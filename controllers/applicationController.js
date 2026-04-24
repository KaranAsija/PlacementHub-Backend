const Application = require("../models/Application");
const Job = require("../models/Job");
const { uploadToS3 } = require("../utils/s3Upload");
const { extractTextFromPDF } = require("../services/resumeParser");
const { evaluateResume } = require("../services/geminiMatchingService");

// GET ALL APPLICATIONS (Admin only) — paginated
exports.getAllApplications = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      Application.find()
        .populate("student", "name email")
        .populate("job", "title companyName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Application.countDocuments()
    ]);

    const validApps = applications.filter((app) => app.job != null);

    res.json({
      applications: validApps,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    next(error);
  }
};

// STUDENT APPLY TO JOB
exports.applyToJob = async (req, res, next) => {
  try {
    // 1️⃣ Check for resume: either newly uploaded OR already in user profile
    let resumeUrl = req.user.resumeUrl;

    if (req.file) {
      resumeUrl = await uploadToS3(req.file);
    }

    if (!resumeUrl) {
      return res.status(400).json({ message: "No resume found. Please upload a resume on your profile first." });
    }

    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: "Job ID is required" });
    }

    // 2️⃣ Check if job exists
    const jobExists = await Job.findById(jobId);
    if (!jobExists) {
      return res.status(404).json({ message: "Job not found" });
    }

    // 3️⃣ Enforce deadline — reject applications past the deadline
    if (jobExists.deadline && new Date() > new Date(jobExists.deadline)) {
      return res.status(400).json({
        message: "The application deadline for this job has passed. You can no longer apply.",
      });
    }

    // 4️⃣ Prevent duplicate application
    const alreadyApplied = await Application.findOne({
      job: jobId,
      student: req.user._id,
    });

    if (alreadyApplied) {
      return res.status(400).json({
        message: "You have already applied for this job",
      });
    }

    // 5️⃣ AI Matching Logic
    let matchScore = null;
    let missingSkills = [];
    let status = "applied"; // default, but should be "shortlisted" if no requirements

    if (jobExists.requirements && jobExists.requirements.length > 0) {
      try {
        // Extract resume text
        const resumeText = await extractTextFromPDF(resumeUrl);

        // Call Gemini matching service
        const aiResult = await evaluateResume(resumeText, jobExists.requirements);

        matchScore = aiResult.matchScore;
        missingSkills = aiResult.missingSkills;

        // Apply decision rule: 50% threshold
        if (matchScore >= 50) {
          status = "shortlisted";
        } else {
          status = "rejected";
        }
      } catch (error) {
        console.error("AI Evaluation failed:", error);
        // Fallback behavior: mark application status as rejected
        status = "rejected";
      }
    } else {
      // If job requirements are empty: Automatically mark student as shortlisted, Do NOT call Gemini API
      status = "shortlisted";
    }

    // 6️⃣ Create application
    const application = await Application.create({
      student: req.user._id,
      job: jobId,
      resumeUrl,
      status, // Use determined status
      matchScore,
      missingSkills
    });

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });

  } catch (error) {
    next(error);
  }
};

// GET MY APPLICATIONS (Student only)
exports.getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate("job", "title location salary company companyName type")
      .sort({ createdAt: -1 });

    const validApps = applications.filter((app) => app.job != null);
    res.json(validApps);
  } catch (error) {
    next(error);
  }
};

// GET APPLICATIONS FOR A JOB (Company only)
exports.getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Verify company owns the job
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.company.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view these applications" });
    }

    const applications = await Application.find({ job: jobId })
      .populate("student", "name email branch cgpa")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// UPDATE APPLICATION STATUS (Company only)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["shortlisted", "rejected", "selected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const application = await Application.findById(id).populate("job");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Verify company owns the job this application refers to
    if (application.job.company.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this status" });
    }

    application.status = status;
    const updatedApplication = await application.save();

    res.json({
      message: `Status updated to ${status}`,
      application: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};