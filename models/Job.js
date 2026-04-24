const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: {
      type: String,
    },
    location: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["internship", "full-time"],
      default: "internship"
    },
    salary: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
    },
    requirements: {
      type: [String],
      default: [],
    },
    isApproved: {
      type: Boolean,
      default: false, // Admin will approve
    },
    // Approval workflow status
    status: {
      type: String,
      enum: ["pending", "approved", "declined"],
      default: "pending"
    },
    deadline: Date,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("Job", jobSchema);