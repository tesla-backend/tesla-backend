const express = require("express");
const router = express.Router();
const ContactMessage = require("../models/ContactMessage");
const { protect } = require("../middleware/auth");

// @route   POST /api/contact  (public - submitted from contact/investor forms)
router.post("/", async (req, res, next) => {
  try {
    const { name, email, phone, subject, message, type } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "name, email and message are required" });
    }
    const entry = await ContactMessage.create({ name, email, phone, subject, message, type });
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/contact  (admin only)
router.get("/", protect, async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    const messages = await ContactMessage.find(filter).sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    next(err);
  }
});

// @route   PATCH /api/contact/:id/status  (admin only)
router.patch("/:id/status", protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const entry = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ message: "Message not found" });
    res.json(entry);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/contact/:id  (admin only)
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const entry = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ message: "Message not found" });
    res.json({ message: "Message deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
