const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["student", "company", "admin"],
      required: true,
    },
    branch: String,
    cgpa: Number,
    companyName: String,
    // Add missing student fields:
    college: String,
    course: String,
    year: Number,
    phone: String,
    skills: [String],
    resumeUrl: String,
    // Add missing company fields:
    industry: String,
    website: String,
    description: String,
    // Add missing admin fields:
    collegeName: String,
    position: String,
    // Admin verification flag
    isVerified: {
      type: Boolean,
      default: false
    },
    // Approval workflow status
    status: {
      type: String,
      enum: ["pending", "verified", "declined"],
      default: "pending"
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("User", userSchema);