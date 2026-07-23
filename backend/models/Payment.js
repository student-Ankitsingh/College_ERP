// models/Payment.js
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ---- Fee Session / Institute Info ----
    feeSession: {
      type: String, // e.g. "2026-2027"
      required: true,
    },

    institute: {
      type: String, // e.g. "MIT"
      required: true,
    },

    receiptNo: {
      type: String,
    },

    feeType: {
      type: String, // e.g. "COMMON"
      default: "COMMON",
    },

    batchYear: {
      type: String, // e.g. "2022-2023"
    },

    // ---- Year Selection (1/2/3/4 Year checkboxes) ----
    yearSelected: {
      type: String,
      enum: ["1 Year", "2 Year", "3 Year", "4 Year"],
    },

    // ---- Amounts ----
    totalFees: {
      type: Number,
      required: true,
    },

    pendingAmount: {
      type: Number,
      required: true,
    },

    netPayingAmt: {
      type: Number,
      default: 0,
    },

    adjustAmount: {
      type: Boolean,
      default: false,
    },

    totalPayingAmt: {
      type: Number,
      default: 0,
    },

    // ---- Payment History ----
    transactions: [
      {
        amount: Number,
        receiptNo: String,
        paidOn: {
          type: Date,
          default: Date.now,
        },
        status: {
          type: String,
          enum: ["success", "pending", "failed"],
          default: "pending",
        },
      },
    ],

    status: {
      type: String,
      enum: ["unpaid", "partial", "paid"],
      default: "unpaid",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Payment", paymentSchema);
