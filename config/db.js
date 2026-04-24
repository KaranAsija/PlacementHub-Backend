const mongoose = require("mongoose");
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error("MongoDB Connection Failed: MONGO_URI is not defined in .env");
    process.exit(1);
  }

  // Mask credentials for safe logging
  const safeUri = uri.replace(/:([^@]+)@/, ':****@');
  console.log("Connecting to MongoDB:", safeUri);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Fail fast with clear error
    });
    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;