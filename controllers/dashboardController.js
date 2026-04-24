const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");

exports.adminDashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const pendingJobs = await Job.countDocuments({ isApproved: false });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalJobs,
        totalApplications,
        pendingJobs,
      },
    });
  } catch (error) {
    next(error);
  }
};
exports.studentDashboard = async (req, res, next) => {
  try {
    const totalApplications = await Application.countDocuments({
      student: req.user._id,
    });

    const selected = await Application.countDocuments({
      student: req.user._id,
      status: "selected",
    });

    const rejected = await Application.countDocuments({
      student: req.user._id,
      status: "rejected",
    });

    const shortlisted = await Application.countDocuments({
      student: req.user._id,
      status: "shortlisted",
    });

    res.status(200).json({
      success: true,
      data: {
        totalApplications,
        selected,
        rejected,
        shortlisted,
      },
    });
  } catch (error) {
    next(error);
  }
};
exports.companyDashboard = async (req, res, next) => {
  try {
    // Jobs created by this company
    const totalJobs = await Job.countDocuments({
      company: req.user._id,
    });

    const approvedJobs = await Job.countDocuments({
      company: req.user._id,
      isApproved: true,
    });

    const pendingJobs = await Job.countDocuments({
      company: req.user._id,
      isApproved: false,
    });

    // Find all jobs of this company
    const companyJobs = await Job.find({
      company: req.user._id,
    }).select("_id");

    const jobIds = companyJobs.map(job => job._id);

    const totalApplications = await Application.countDocuments({
      job: { $in: jobIds },
    });

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        approvedJobs,
        pendingJobs,
        totalApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};