const express = require("express");
const router = express.Router();

const { login, register } = require("../controllers/authController");

// =========================
// AUTH ROUTES
// =========================

// Register User (Admin creates Student / Optional Admin Registration)
router.post("/register", register);

// Login
// Admin  -> Email + Password
// Student -> Enrollment + Password
router.post("/login", login);

module.exports = router;
