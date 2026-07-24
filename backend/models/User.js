const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    fatherName: {
      type: String,
      required: true,
      trim: true,
    },

    enrollment: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    regNo: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    institute: {
      type: String,
      default: "MIT",
      trim: true,
    },

    course: {
      type: String,
      trim: true,
    },

    branch: {
      type: String,
      trim: true,
    },

    semester: {
      type: String,
      trim: true,
    },

    batch: {
      type: String,
      trim: true,
    },

    scholarNumber: {
      type: String,
      trim: true,
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
