// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    fatherName: {
      type: String,
      required: true,
    },

    enrollment: {
      type: String,
      unique: true,
    },

    regNo: {
      type: String, // "Reg. No." field in UI
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
    },

    password: {
      type: String,
      required: true,
    },

    institute: {
      type: String,
      default: "MIT", // "Institute" dropdown in UI
    },

    course: String,
    branch: String,
    semester: String,
    batch: String, // Batch Year e.g. "2022-2023"

    scholarNumber: String,

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
