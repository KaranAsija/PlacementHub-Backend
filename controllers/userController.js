const User = require("../models/User");

// GET ALL USERS (Admin only) API with Pagination & Search
exports.getUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";
        const isVerifiedParam = req.query.isVerified;
        const roleParam = req.query.role;
        const statusParam = req.query.status;

        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ];
        }

        if (isVerifiedParam !== undefined) {
            query.isVerified = isVerifiedParam === 'true';
        }

        if (roleParam) {
            query.role = roleParam;
        }

        if (statusParam) {
            if (statusParam === "pending") {
                // Include docs that have status:"pending" OR no status field at all (legacy records)
                query.$and = query.$and || [];
                query.$and.push({
                    $or: [
                        { status: "pending" },
                        { status: { $exists: false } }
                    ]
                });
            } else {
                query.status = statusParam;
            }
        }

        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            User.find(query).select("-password").skip(skip).limit(limit).sort({ createdAt: -1 }),
            User.countDocuments(query)
        ]);

        const [totalStudents, totalCompanies] = await Promise.all([
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "company" })
        ]);

        res.json({
            users,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            stats: {
                totalStudents,
                totalCompanies
            }
        });
    } catch (err) {
        next(err);
    }
};

// VERIFY USER (Admin only)
exports.verifyUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.isVerified = true;
        user.status = "verified";
        await user.save();

        res.json({ message: "User verified successfully", user });
    } catch (err) {
        next(err);
    }
};

// DECLINE USER (Admin only)
exports.declineUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.isVerified = false;
        user.status = "declined";
        await user.save();

        res.json({ message: "User declined successfully", user });
    } catch (err) {
        next(err);
    }
};

// GET SINGLE USER BY ID (Admin only — for View Profile)
exports.getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch (err) {
        next(err);
    }
};
