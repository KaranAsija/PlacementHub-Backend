const express = require("express");
const router = express.Router();
const { getUsers, verifyUser, declineUser, getUserById } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// Admin routes for managing users
router.get("/", protect, authorize("admin"), getUsers);
router.get("/:id", protect, authorize("admin"), getUserById);
router.patch("/:id/verify", protect, authorize("admin"), verifyUser);
router.patch("/:id/decline", protect, authorize("admin"), declineUser);

module.exports = router;
