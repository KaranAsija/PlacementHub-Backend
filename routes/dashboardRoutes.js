const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware.js");
const { authorize } = require("../middleware/roleMiddleware");
const { adminDashboard } = require("../controllers/dashboardController");

router.get(
  "/admin",
  protect,
  authorize("admin"),
  adminDashboard
);
const { studentDashboard } = require("../controllers/dashboardController");

router.get(
  "/student",
  protect,
  authorize("student"),
  studentDashboard
);
const { companyDashboard } = require("../controllers/dashboardController");

router.get(
  "/company",
  protect,
  authorize("company"),
  companyDashboard
);

module.exports = router;