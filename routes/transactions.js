const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const InvestorAccount = require("../models/InvestorAccount");
const { protect } = require("../middleware/auth");

// @route   POST /api/transactions  (public - investor submits a deposit or withdrawal request)
router.post("/", async (req, res, next) => {
  try {
    const { accountId, type, amount, method, txHash, proofImage, payoutWalletAddress } = req.body;

    if (!accountId || !type || !amount) {
      return res.status(400).json({ message: "accountId, type and amount are required" });
    }

    const account = await InvestorAccount.findById(accountId);
    if (!account) return res.status(404).json({ message: "Investor account not found" });

    if (type === "Withdrawal" && amount > account.balance) {
      return res.status(400).json({ message: "Withdrawal amount exceeds available balance" });
    }

    const tx = await Transaction.create({
      account: accountId,
      type,
      amount,
      method,
      txHash,
      proofImage,
      payoutWalletAddress,
      status: "Pending",
    });

    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/transactions  (admin only - list with filters)
router.get("/", protect, async (req, res, next) => {
  try {
    const { status, type } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    const transactions = await Transaction.find(filter)
      .populate("account", "name email balance")
      .sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/transactions/:id  (admin only)
router.get("/:id", protect, async (req, res, next) => {
  try {
    const tx = await Transaction.findById(req.params.id).populate("account", "name email balance");
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    res.json(tx);
  } catch (err) {
    next(err);
  }
});

// @route   PATCH /api/transactions/:id  (admin only - approve or reject, adjusts account balance)
router.patch("/:id", protect, async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "status must be Approved or Rejected" });
    }

    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    if (tx.status !== "Pending") {
      return res.status(400).json({ message: `Transaction was already ${tx.status.toLowerCase()}` });
    }

    const account = await InvestorAccount.findById(tx.account);
    if (!account) return res.status(404).json({ message: "Linked investor account not found" });

    if (status === "Approved") {
      if (tx.type === "Deposit") {
        account.balance += tx.amount;
        account.totalDeposited += tx.amount;
      } else if (tx.type === "Withdrawal") {
        if (tx.amount > account.balance) {
          return res.status(400).json({ message: "Account balance is insufficient for this withdrawal" });
        }
        account.balance -= tx.amount;
        account.totalWithdrawn += tx.amount;
      }
      await account.save();
    }

    tx.status = status;
    if (adminNote !== undefined) tx.adminNote = adminNote;
    tx.processedAt = new Date();
    await tx.save();

    res.json({ transaction: tx, account });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
