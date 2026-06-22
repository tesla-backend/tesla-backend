const express = require("express");
const router = express.Router();
const InvestorAccount = require("../models/InvestorAccount");
const { generateToken } = require("../utils/generateToken");
const { protect } = require("../middleware/auth");

// @route   POST /api/investors/register  (public - signup from /tesla-invest)
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }
    const exists = await InvestorAccount.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ message: "An account already exists for this email" });

    const account = await InvestorAccount.create({ name, email, password });
    const token = generateToken(account._id);
    res.status(201).json({ token, account });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/investors/login  (public - investor portal login)
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const account = await InvestorAccount.findOne({ email: (email || "").toLowerCase().trim() });
    if (!account || !(await account.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (account.status === "Suspended") {
      return res.status(403).json({ message: "This account has been suspended. Contact support." });
    }
    const token = generateToken(account._id);
    res.json({ token, account });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/investors  (admin only - list all investor accounts)
router.get("/", protect, async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    const accounts = await InvestorAccount.find(filter).sort({ createdAt: -1 });
    res.json(accounts);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/investors/:id  (admin only)
router.get("/:id", protect, async (req, res, next) => {
  try {
    const account = await InvestorAccount.findById(req.params.id);
    if (!account) return res.status(404).json({ message: "Investor account not found" });
    res.json(account);
  } catch (err) {
    next(err);
  }
});

// @route   PATCH /api/investors/:id  (admin only - manual balance/shares/status adjustment)
router.patch("/:id", protect, async (req, res, next) => {
  try {
    const { balance, shares, status, adminNote, name } = req.body;
    const account = await InvestorAccount.findById(req.params.id);
    if (!account) return res.status(404).json({ message: "Investor account not found" });

    if (balance !== undefined) account.balance = balance;
    if (shares !== undefined) account.shares = shares;
    if (status !== undefined) account.status = status;
    if (adminNote !== undefined) account.adminNote = adminNote;
    if (name !== undefined) account.name = name;

    await account.save();
    res.json(account);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/investors/:id  (admin only)
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const account = await InvestorAccount.findByIdAndDelete(req.params.id);
    if (!account) return res.status(404).json({ message: "Investor account not found" });
    res.json({ message: "Investor account deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
