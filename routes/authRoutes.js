const express = require("express");
const router = express.Router();
const validate = require("../middleware/validate");
const { registerSchema, loginSchema } = require("../validators/authValidator");
const { register, login, updateProfile, updateResume } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware"); // 👈 ADD THIS LINE
const upload = require("../middleware/uploadMiddleware");

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

// NEW PROTECTED ROUTE
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

router.put("/profile", protect, updateProfile);
router.put("/resume", protect, authorize("student"), upload.single("resume"), updateResume);

module.exports = router;