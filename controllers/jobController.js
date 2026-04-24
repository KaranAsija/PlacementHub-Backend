const Job = require("../models/Job");
const Application = require("../models/Application");

// CREATE JOB (Company Only)
exports.createJob = async (req, res, next) => {
  try {
    const { title, description, location, salary, deadline, type, duration, requirements, companyName } = req.body;
    if (!title || !description || !location || !salary || !deadline) {
      return res.status(400).json({ message: "All marked fields are required" });
    }
    const job = await Job.create({
      title,
      description,
      location,
      salary,
      deadline,
      type,
      duration,
      requirements,
      companyName,
      company: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

// GET ALL APPROVED JOBS (public listing — excludes expired jobs for students/guests)
exports.getJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, location, search } = req.query;

    const query = {
      isApproved: true,
      // Exclude jobs whose deadline has already passed
      deadline: { $gte: new Date() },
    };

    // Filter by location
    if (location) {
      query.location = location;
    }

    // Search by title (case insensitive)
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const jobs = await Job.find(query)
      .populate("company", "name email")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      jobs,
    });

  } catch (error) {
    next(error);
  }
};

// GET ALL JOBS for Admin — no deadline, no approval filter (admin sees everything)
exports.getAllJobsAdmin = async (req, res, next) => {
  try {
    const jobs = await Job.find({})
      .populate("company", "name email companyName")
      .sort({ createdAt: -1 });

    res.status(200).json(jobs);
  } catch (error) {
    next(error);
  }
};


// ADMIN APPROVES JOB
exports.approveJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.isApproved = true;
    job.status = "approved";
    await job.save();

    res.json({ message: "Job approved successfully", job });
  } catch (error) {
    next(error);
  }
};

// ADMIN DECLINES JOB
exports.declineJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.isApproved = false;
    job.status = "declined";
    await job.save();

    res.json({ message: "Job declined successfully", job });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE JOB BY ID
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate("company", "name email companyName");
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (error) {
    next(error);
  }
};

// GET MY JOBS (Company only) — no deadline filter so company sees all their jobs
exports.getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ company: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

// GET PENDING JOBS (Admin only) — paginated
exports.getPendingJobs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { isApproved: false, status: { $ne: "declined" } };

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate("company", "name email companyName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Job.countDocuments(query)
    ]);

    res.json({
      jobs,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE JOB (Company only)
exports.updateJob = async (req, res, next) => {
  try {
    const { title, description, location, salary, deadline, type, duration, requirements, companyName } = req.body;
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if the user is the owner of the job
    if (job.company.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this job" });
    }

    job.title = title || job.title;
    job.description = description || job.description;
    job.location = location || job.location;
    job.salary = salary || job.salary;
    job.deadline = deadline || job.deadline;
    if (type) job.type = type;
    if (duration) job.duration = duration;
    if (requirements) job.requirements = requirements;
    if (companyName) job.companyName = companyName;

    const updatedJob = await job.save();
    res.json(updatedJob);
  } catch (error) {
    next(error);
  }
};

// DELETE JOB (Company owner or Admin)
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if user is the owner OR an admin
    if (job.company.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this job" });
    }

    // Cascade delete associated applications
    await Application.deleteMany({ job: job._id });

    await job.deleteOne();
    res.json({ message: "Job removed successfully" });
  } catch (error) {
    next(error);
  }
};