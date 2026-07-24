const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ==========================
// REGISTER
// ==========================
exports.register = async (req, res) => {
  try {
    const {
      name,
      fatherName,
      email,
      enrollment,
      password,
      role,
      institute,
      course,
      branch,
      semester,
      batch,
      scholarNumber,
    } = req.body;

    if (!name || !fatherName || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, Father Name and Password are required",
      });
    }

    const existingUser = await User.findOne({
      $or: [
        ...(email ? [{ email }] : []),
        ...(enrollment ? [{ enrollment }] : []),
      ],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,

      fatherName,

      email,

      enrollment,

      password: hashedPassword,

      institute: institute || "MIT",

      course,

      branch,

      semester,

      batch,

      scholarNumber,

      role: role || "student",
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ==========================
// LOGIN
// ==========================
exports.login = async (req, res) => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: "Login ID and Password are required",
      });
    }

    // Admin login -> Email
    let user;

    user = await User.findOne({
      $or: [
        {
          email: loginId.toLowerCase(),
        },
        {
          enrollment: loginId,
        },
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.status === "inactive") {
      return res.status(403).json({
        success: false,
        message: "Account inactive",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRE || "7d",
      },
    );

    res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      role: user.role,
      user: {
        _id: user._id,
        name: user.name,
        fatherName: user.fatherName,
        email: user.email,
        enrollment: user.enrollment,
        regNo: user.regNo,
        institute: user.institute,
        course: user.course,
        branch: user.branch,
        semester: user.semester,
        batch: user.batch,
        scholarNumber: user.scholarNumber,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
