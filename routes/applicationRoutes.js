const express = require("express");
const router = express.Router();
const validate = require("../middleware/validate");
const { applicationSchema } = require("../validators/applicationValidator");
const { applyToJob, getMyApplications, getJobApplications, updateApplicationStatus, getAllApplications } = require("../controllers/applicationController");
const { protect } = require("../middleware/authMiddleware");
const { authorize, requireVerification } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Student applies
router.post(
  "/apply",
  protect,
  authorize("student"),
  requireVerification,
  upload.single("resume"),
  validate(applicationSchema),
  applyToJob
);

// Student views their own applications
router.get("/me", protect, authorize("student"), getMyApplications);

// Admin views absolutely all applications
router.get("/all", protect, authorize("admin"), getAllApplications);

// Company views all applications for their specific job
router.get("/job/:jobId", protect, authorize("company"), getJobApplications);

// Company updates application status
router.put("/:id/status", protect, authorize("company"), updateApplicationStatus);

module.exports = router;