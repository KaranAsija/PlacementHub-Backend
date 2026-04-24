/**
 * seedAdmin.js
 * ─────────────────────────────────────────────────────────────
 * One-time script to create the seeded College Admin account.
 *
 * Usage:
 *   node seedAdmin.js
 *
 * Credentials are read from environment variables (or fall back
 * to the defaults shown below). Override before running in prod:
 *
 *   ADMIN_NAME="Dr. Placement Officer" \
 *   ADMIN_EMAIL="admin@placementhub.com" \
 *   ADMIN_PASSWORD="SecurePass@2024" \
 *   node seedAdmin.js
 * ─────────────────────────────────────────────────────────────
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const ADMIN_NAME     = process.env.ADMIN_NAME     || "College Admin";
const ADMIN_EMAIL    = process.env.ADMIN_EMAIL    || "admin@placementhub.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@12345";

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅  Connected to MongoDB");

    // Prevent duplicate seeding
    const existing = await User.findOne({ role: "admin" });
    if (existing) {
      console.log(`⚠️   An admin account already exists: ${existing.email}`);
      console.log("    Skipping seed. Delete the existing admin first if you want to re-seed.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    const admin = await User.create({
      name:        ADMIN_NAME,
      email:       ADMIN_EMAIL,
      password:    hashedPassword,
      role:        "admin",
      isVerified:  true,
      status:      "verified",
      collegeName: "PlacementHub Institute",
      position:    "Placement Officer",
    });

    console.log("🎉  Admin account seeded successfully!");
    console.log(`    Name  : ${admin.name}`);
    console.log(`    Email : ${admin.email}`);
    console.log(`    Role  : ${admin.role}`);
    console.log("\n⚠️   IMPORTANT: Change the password immediately after first login.");
  } catch (err) {
    console.error("❌  Error seeding admin:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌  Disconnected from MongoDB");
    process.exit(0);
  }
}

seedAdmin();
