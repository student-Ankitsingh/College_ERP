// routes/studentRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const studentController = require("../controllers/studentController");

// student management
router.post("/create", authMiddleware, studentController.createStudent);
router.get("/all", authMiddleware, studentController.getStudents);
router.get("/stats", authMiddleware, studentController.getStats);

// fee payment
router.get("/fee-details", authMiddleware, studentController.getFeeDetails);
router.post("/pay", authMiddleware, studentController.payFee);
router.get(
  "/pending-payments",
  authMiddleware,
  studentController.pendingPayments,
);

module.exports = router;
