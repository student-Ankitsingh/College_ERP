const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Fee Session / Institute
    feeSession: {
      type: String,
      required: true,
      trim: true,
    },

    institute: {
      type: String,
      required: true,
      trim: true,
    },

    receiptNo: {
      type: String,
      trim: true,
    },

    feeType: {
      type: String,
      default: "COMMON",
      trim: true,
    },

    batchYear: {
      type: String,
      trim: true,
    },

    // Selected Year
    yearSelected: {
      type: String,
      enum: ["1 Year", "2 Year", "3 Year", "4 Year"],
    },

    // Fee Amounts
    totalFees: {
      type: Number,
      required: true,
      default: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
    },

    pendingAmount: {
      type: Number,
      required: true,
      default: 0,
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

    // Payment History
    transactions: [
      {
        amount: {
          type: Number,
          default: 0,
        },

        receiptNo: {
          type: String,
          trim: true,
        },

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
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Payment", paymentSchema);
