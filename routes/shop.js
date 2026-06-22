const express = require("express");
const router = express.Router();
const ShopItem = require("../models/ShopItem");
const { protect } = require("../middleware/auth");

router.get("/", async (req, res, next) => {
  try {
    const items = await ShopItem.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const item = await ShopItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Shop item not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, async (req, res, next) => {
  try {
    const item = await ShopItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, async (req, res, next) => {
  try {
    const item = await ShopItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Shop item not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const item = await ShopItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Shop item not found" });
    res.json({ message: "Shop item deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
