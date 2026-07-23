// controllers/studentController.js
const User = require("../models/User");
const Payment = require("../models/Payment");
const bcrypt = require("bcryptjs");

// ================= STUDENT MANAGEMENT =================

// CREATE STUDENT (admin only)
exports.createStudent = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access Denied",
      });
    }

    const {
      name,
      fatherName,
      enrollment,
      regNo,
      password,
      institute,
      course,
      branch,
      semester,
      batch,
      scholarNumber,
      totalFees,
      feeSession,
      feeType,
      receiptNo,
    } = req.body;

    const studentExist = await User.findOne({ enrollment });

    if (studentExist) {
      return res.status(400).json({
        message: "User already Exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = await User.create({
      name,
      fatherName,
      enrollment,
      regNo,
      password: hashedPassword,
      institute: institute || "MIT",
      course,
      branch,
      semester,
      batch,
      scholarNumber,
      role: "student",
    });

    await Payment.create({
      studentId: student._id,
      feeSession: feeSession || "2026-2027",
      institute: institute || "MIT",
      receiptNo,
      feeType: feeType || "COMMON",
      batchYear: batch,
      totalFees,
      pendingAmount: totalFees,
    });

    res.status(201).json({
      message: "Student Created Successfully",
      student,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET ALL STUDENTS (used by StudentDashboard.jsx -> /api/student/all)
exports.getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
    });

    res.status(200).json(students);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET DASHBOARD STATS (Total Students / Pending Fees / Total Income cards)
exports.getStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: "student" });

    const agg = await Payment.aggregate([
      {
        $group: {
          _id: null,
          totalFees: { $sum: "$totalFees" },
          totalPending: { $sum: "$pendingAmount" },
        },
      },
    ]);

    const totalFees = agg[0]?.totalFees || 0;
    const totalPending = agg[0]?.totalPending || 0;
    const totalIncome = totalFees - totalPending;

    res.status(200).json({
      totalStudents,
      totalPending,
      totalIncome,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ================= FEE PAYMENT (Online Fee Payment page) =================

// GET FEE DETAILS -> auto-fills the payment form for the logged-in student
exports.getFeeDetails = async (req, res) => {
  try {
    const studentId = req.user.id; // from JWT payload

    const student = await User.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student Not Found",
      });
    }

    const payment = await Payment.findOne({
      studentId,
      status: { $ne: "paid" },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      // Left column
      feeSession: payment?.feeSession || "2026-2027",
      institute: student.institute,
      studentName: student.name,
      fatherName: student.fatherName,
      enrolmentNo: student.enrollment,
      regNo: student.regNo || "",

      // Right column
      receiptNo: payment?.receiptNo || "",
      feeType: payment?.feeType || "COMMON",
      batchYear: student.batch,
      course: student.course,
      branch: student.branch,
      semester: student.semester,

      // Bottom
      scholarNo: student.scholarNumber,
      paymentId: payment?._id || null,
      pendingAmount: payment?.pendingAmount || 0,
      totalFees: payment?.totalFees || 0,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// PAY FEE -> handles "Pay Now" button
exports.payFee = async (req, res) => {
  try {
    const studentId = req.user.id;

    const {
      paymentId,
      yearSelected,
      netPayingAmt,
      adjustAmount,
      totalPayingAmt,
    } = req.body;

    const payment = await Payment.findOne({
      _id: paymentId,
      studentId,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment Record Not Found",
      });
    }

    if (!totalPayingAmt || totalPayingAmt <= 0) {
      return res.status(400).json({
        message: "Invalid Paying Amount",
      });
    }

    payment.yearSelected = yearSelected;
    payment.netPayingAmt = netPayingAmt;
    payment.adjustAmount = adjustAmount;
    payment.totalPayingAmt = totalPayingAmt;

    payment.pendingAmount = Math.max(payment.pendingAmount - totalPayingAmt, 0);

    payment.status = payment.pendingAmount === 0 ? "paid" : "partial";

    payment.transactions.push({
      amount: totalPayingAmt,
      receiptNo: payment.receiptNo,
      status: "success",
    });

    await payment.save();

    res.status(200).json({
      message: "Payment Successful",
      payment,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET PENDING PAYMENTS (admin view)
exports.pendingPayments = async (req, res) => {
  try {
    const pending = await Payment.find({
      pendingAmount: { $gt: 0 },
    }).populate("studentId");

    res.status(200).json(pending);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
