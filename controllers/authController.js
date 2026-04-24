const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { uploadToS3, deleteFromS3 } = require("../utils/s3Upload");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// REGISTER
exports.register = async (req, res, next) => {
  try {
    const {
      name, email, password, role,
      college, course, year, phone, skills,
      companyName, industry, website, description,
      collegeName, position
    } = req.body;

    // Block self-registration as College Admin — admins are seeded only
    if (role === "admin") {
      return res.status(403).json({ message: "College Admin accounts cannot be created through registration. Please contact the system administrator." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      college,
      course,
      year,
      phone,
      skills,
      companyName,
      industry,
      website,
      description,
      collegeName,
      position,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        resumeUrl: user.resumeUrl,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error)
  }
};

// LOGIN
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        id: user._id, // Adding this because the frontend explicitly checks `user.id` everywhere
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName, // Adding these for dashboards
        college: user.college,
        course: user.course,
        phone: user.phone,
        year: user.year,
        cgpa: user.cgpa,
        skills: user.skills,
        resumeUrl: user.resumeUrl,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error)
  }
};

// UPDATE PROFILE
exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.college !== undefined) user.college = req.body.college;
    if (req.body.course !== undefined) user.course = req.body.course;
    if (req.body.year !== undefined) user.year = req.body.year;
    if (req.body.cgpa !== undefined) user.cgpa = req.body.cgpa;
    if (req.body.skills !== undefined) user.skills = req.body.skills;
    if (req.body.companyName !== undefined) user.companyName = req.body.companyName;

    // Users should not be able to update their email, password, or role from this route

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      branch: updatedUser.branch,
      phone: updatedUser.phone,
      college: updatedUser.college,
      course: updatedUser.course,
      year: updatedUser.year,
      cgpa: updatedUser.cgpa,
      skills: updatedUser.skills,
      companyName: updatedUser.companyName,
      resumeUrl: updatedUser.resumeUrl,
      isVerified: updatedUser.isVerified,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE RESUME
exports.updateResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Resume file required" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.resumeUrl) {
      await deleteFromS3(user.resumeUrl);
    }

    const resumeUrl = await uploadToS3(req.file);

    user.resumeUrl = resumeUrl;
    const updatedUser = await user.save();

    res.json({
      message: "Resume updated successfully",
      resumeUrl: updatedUser.resumeUrl
    });
  } catch (error) {
    next(error);
  }
};