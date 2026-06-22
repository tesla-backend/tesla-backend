const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Vehicle = require("../models/Vehicle");
const ShopItem = require("../models/ShopItem");
const EnergyProduct = require("../models/EnergyProduct");
const { protect } = require("../middleware/auth");
const { generateOrderNumber } = require("../utils/generateOrderNumber");

const MODEL_MAP = { vehicle: Vehicle, shop: ShopItem, energy: EnergyProduct };

// @route   POST /api/orders  (public - submitted from storefront checkout)
router.post("/", async (req, res, next) => {
  try {
    const { customer, itemType, itemName, itemRef, quantity, amount, currency, payment } = req.body;

    if (!customer?.name || !customer?.email || !itemName || !amount) {
      return res.status(400).json({ message: "customer, itemName and amount are required" });
    }

    let orderNumber;
    let unique = false;
    while (!unique) {
      orderNumber = generateOrderNumber();
      const existing = await Order.findOne({ orderNumber });
      if (!existing) unique = true;
    }

    const itemModelMap = { vehicle: "Vehicle", shop: "ShopItem", energy: "EnergyProduct" };

    const order = await Order.create({
      orderNumber,
      customer,
      itemType: itemType || "vehicle",
      itemName,
      itemRef: itemRef || undefined,
      itemModel: itemModelMap[itemType] || undefined,
      quantity: quantity || 1,
      amount,
      currency: currency || "USD",
      payment: payment || {},
      status: "Pending Payment",
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/orders  (admin only - list with optional filters)
router.get("/", protect, async (req, res, next) => {
  try {
    const { status, itemType, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (itemType) filter.itemType = itemType;
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "customer.name": { $regex: search, $options: "i" } },
        { "customer.email": { $regex: search, $options: "i" } },
        { itemName: { $regex: search, $options: "i" } },
      ];
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/orders/:id  (admin only)
router.get("/:id", protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// @route   PATCH /api/orders/:id/status  (admin only)
router.patch("/:id/status", protect, async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const previousStatus = order.status;
    order.status = status || order.status;
    if (adminNote !== undefined) order.adminNote = adminNote;
    await order.save();

    // Decrement stock the first time an order moves into Confirmed
    if (status === "Confirmed" && previousStatus !== "Confirmed" && order.itemRef && order.itemModel) {
      const Model = MODEL_MAP[order.itemType];
      if (Model) {
        const item = await Model.findById(order.itemRef);
        if (item && typeof item.stock === "number") {
          item.stock = Math.max(0, item.stock - order.quantity);
          await item.save();
        }
      }
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/orders/:id  (admin only)
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
