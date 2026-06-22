const express = require("express");
const router = express.Router();
const Vehicle = require("../models/Vehicle");
const { protect } = require("../middleware/auth");

// @route   GET /api/vehicles  (public - used by storefront)
router.get("/", async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/vehicles/:id
router.get("/:id", async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/vehicles  (admin only)
router.post("/", protect, async (req, res, next) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json(vehicle);
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/vehicles/:id  (admin only)
router.put("/:id", protect, async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    Object.assign(vehicle, req.body);
    await vehicle.save(); // triggers pre-save stock/status logic
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

// @route   PATCH /api/vehicles/:id/stock  (admin only - quick stock adjust)
router.patch("/:id/stock", protect, async (req, res, next) => {
  try {
    const { stock } = req.body;
    if (stock === undefined) return res.status(400).json({ message: "stock is required" });
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    vehicle.stock = stock;
    await vehicle.save();
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/vehicles/:id  (admin only)
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    res.json({ message: "Vehicle deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
