// controllers/studentController.js

const User = require("../models/User");
const Payment = require("../models/Payment");
const bcrypt = require("bcryptjs");

// =======================================================
// CREATE STUDENT (ADMIN ONLY)
// =======================================================

exports.createStudent = async (req, res) => {
  try {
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

    if (!name || !fatherName || !enrollment || !password) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing",
      });
    }

    const existingStudent = await User.findOne({
      enrollment,
    });

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: "Student already exists",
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
      totalFees: Number(totalFees) || 0,
      paidAmount:0,
      pendingAmount: Number(totalFees) || 0,
      status: "unpaid",
    });

    res.status(201).json({
      success: true,
      message: "Student Created Successfully",
      student,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// GET ALL STUDENTS (ADMIN)
// =======================================================

exports.getStudents = async (req, res) => {
  try {
    const students = await User.find(
      {
        role: "student",
      },
      {
        password: 0,
      },
    ).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// ADMIN DASHBOARD STATS
// =======================================================

exports.getStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({
      role: "student",
    });

    const paymentStats = await Payment.aggregate([
      {
        $group: {
          _id: null,
          totalFees: {
            $sum: "$totalFees",
          },
          totalPending: {
            $sum: "$pendingAmount",
          },
        },
      },
    ]);

    const totalFees = paymentStats[0]?.totalFees || 0;

    const totalPending = paymentStats[0]?.totalPending || 0;

    const totalIncome = totalFees - totalPending;

    const paidStudents = await Payment.countDocuments({
      status: "paid",
    });

    const partialStudents = await Payment.countDocuments({
      status: "partial",
    });

    const unpaidStudents = await Payment.countDocuments({
      status: "unpaid",
    });

    res.status(200).json({
      success: true,
      totalStudents,
      totalFees,
      totalIncome,
      totalPending,
      paidStudents,
      partialStudents,
      unpaidStudents,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// GET STUDENT FEE DETAILS (STUDENT DASHBOARD)
// =======================================================

exports.getFeeDetails = async (req, res) => {
  try {
    const studentId = req.user.id;

    const student = await User.findById(studentId).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student Not Found",
      });
    }

    const payment = await Payment.findOne({
      studentId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,

      student: {
        _id: student._id,
        name: student.name,
        fatherName: student.fatherName,
        enrollment: student.enrollment,
        regNo: student.regNo,
        institute: student.institute,
        course: student.course,
        branch: student.branch,
        semester: student.semester,
        batch: student.batch,
        scholarNumber: student.scholarNumber,
      },

      payment: payment
        ? {
            paymentId: payment._id,
            feeSession: payment.feeSession,
            institute: payment.institute,
            receiptNo: payment.receiptNo,
            feeType: payment.feeType,
            batchYear: payment.batchYear,
            yearSelected: payment.yearSelected,
            totalFees: payment.totalFees,
            pendingAmount: payment.pendingAmount,
            netPayingAmt: payment.netPayingAmt,
            adjustAmount: payment.adjustAmount,
            totalPayingAmt: payment.totalPayingAmt,
            status: payment.status,
            transactions: payment.transactions,
          }
        : null,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// PAY FEE
// =======================================================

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
        success: false,
        message: "Payment Record Not Found",
      });
    }

    const payingAmount = Number(totalPayingAmt);

    if (!payingAmount || payingAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid Paying Amount",
      });
    }

    if (payingAmount > payment.pendingAmount) {
      return res.status(400).json({
        success: false,
        message: "Paying amount cannot exceed pending amount",
      });
    }

    payment.yearSelected = yearSelected;
    payment.netPayingAmt = Number(netPayingAmt) || payingAmount;
    payment.adjustAmount = adjustAmount;
    payment.totalPayingAmt += payingAmount;
    payment.paidAmount += payingAmount;

    payment.pendingAmount = payment.pendingAmount - payingAmount;

    if (payment.pendingAmount <= 0) {
      payment.pendingAmount = 0;
      payment.status = "paid";
    } else {
      payment.status = "partial";
    }

    payment.transactions.push({
      amount: payingAmount,
      receiptNo: payment.receiptNo,
      status: "success",
    });

    await payment.save();

    res.status(200).json({
      success: true,
      message: "Payment Successful",
      payment,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// ADMIN - PENDING PAYMENTS
// =======================================================

exports.pendingPayments = async (req, res) => {
  try {
    const pendingPayments = await Payment.find({
      pendingAmount: {
        $gt: 0,
      },
    })
      .populate(
        "studentId",
        "name fatherName enrollment regNo institute course branch semester batch scholarNumber",
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      count: pendingPayments.length,
      payments: pendingPayments,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
