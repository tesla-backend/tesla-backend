const express = require("express");
const router = express.Router();
const EnergyProduct = require("../models/EnergyProduct");
const { protect } = require("../middleware/auth");

router.get("/", async (req, res, next) => {
  try {
    const products = await EnergyProduct.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await EnergyProduct.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Energy product not found" });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, async (req, res, next) => {
  try {
    const product = await EnergyProduct.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", protect, async (req, res, next) => {
  try {
    const product = await EnergyProduct.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: "Energy product not found" });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const product = await EnergyProduct.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Energy product not found" });
    res.json({ message: "Energy product deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
