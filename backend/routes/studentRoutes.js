const express = require("express");
const router = express.Router();

const {
  authMiddleware,
  adminMiddleware,
  studentMiddleware,
} = require("../middleware/authMiddleware");

const studentController = require("../controllers/studentController");

/*
====================================================
                ADMIN ROUTES
====================================================
*/

// Create Student
router.post(
  "/create",
  authMiddleware,
  adminMiddleware,
  studentController.createStudent,
);

// Get All Students
router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  studentController.getStudents,
);

// Dashboard Stats
router.get(
  "/stats",
  authMiddleware,
  adminMiddleware,
  studentController.getStats,
);

// Pending Payments
router.get(
  "/pending",
  authMiddleware,
  adminMiddleware,
  studentController.pendingPayments,
);

/*
====================================================
                STUDENT ROUTES
====================================================
*/

// Student Dashboard Details
router.get(
  "/fee-details",
  authMiddleware,
  studentMiddleware,
  studentController.getFeeDetails,
);

// Student Pay Fee
router.post(
  "/pay",
  authMiddleware,
  studentMiddleware,
  studentController.payFee,
);

module.exports = router;
