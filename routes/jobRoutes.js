const express = require("express");
const validate = require("../middleware/validate");
const { jobSchema } = require("../validators/jobValidator");
const {
  createJob,
  getJobs,
  approveJob,
  declineJob,
  getJobById,
  getMyJobs,
  getPendingJobs,
  getAllJobsAdmin,
  updateJob,
  deleteJob
} = require("../controllers/jobController.js");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { authorize, requireVerification } = require("../middleware/roleMiddleware");

// Public route
router.get("/", getJobs);

// Company only route
router.post(
  "/",
  protect,
  authorize("company"),
  requireVerification,
  validate(jobSchema),
  createJob
);
router.get("/company/my-jobs", protect, authorize("company"), getMyJobs);
router.put("/:id", protect, authorize("company"), validate(jobSchema), updateJob);

// Admin only routes
router.get("/admin/pending", protect, authorize("admin"), getPendingJobs);
router.get("/admin/all", protect, authorize("admin"), getAllJobsAdmin);
router.patch("/:id/approve", protect, authorize("admin"), approveJob);
router.patch("/:id/decline", protect, authorize("admin"), declineJob);

// Both Company & Admin can delete
router.delete("/:id", protect, authorize("company", "admin"), deleteJob);

// Public route for single job (place at the bottom to avoid matching /company/my-jobs)
router.get("/:id", getJobById);

module.exports = router;