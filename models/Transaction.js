const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    account: { type: mongoose.Schema.Types.ObjectId, ref: "InvestorAccount", required: true },
    type: { type: String, enum: ["Deposit", "Withdrawal"], required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ["BTC", "ETH", "USDT"], default: "BTC" },
    txHash: { type: String, default: "" },
    proofImage: { type: String, default: "" },
    payoutWalletAddress: { type: String, default: "" }, // for withdrawals - where to send funds
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    adminNote: { type: String, default: "" },
    processedAt: { type: Date },
  },
  { timestamps: true }
);

transactionSchema.index({ status: 1 });
transactionSchema.index({ account: 1 });

module.exports = mongoose.model("Transaction", transactionSchema);
