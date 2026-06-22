const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const Vehicle = require("../models/Vehicle");
const EnergyProduct = require("../models/EnergyProduct");
const ShopItem = require("../models/ShopItem");
const Order = require("../models/Order");
const ContactMessage = require("../models/ContactMessage");
const InvestorAccount = require("../models/InvestorAccount");
const Transaction = require("../models/Transaction");

router.get("/", protect, async (req, res, next) => {
  try {
    const [
      vehicleCount,
      lowStockVehicles,
      energyCount,
      shopCount,
      totalOrders,
      pendingOrders,
      newMessages,
      investorCount,
      pendingTransactions,
      revenueAgg,
    ] = await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: { $in: ["Low Stock", "Out of Stock"] } }),
      EnergyProduct.countDocuments(),
      ShopItem.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["Pending Payment", "Payment Submitted"] } }),
      ContactMessage.countDocuments({ status: "New" }),
      InvestorAccount.countDocuments(),
      Transaction.countDocuments({ status: "Pending" }),
      Order.aggregate([
        { $match: { status: { $in: ["Confirmed", "Processing", "Shipped/Scheduled", "Completed"] } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);
    const recentMessages = await ContactMessage.find().sort({ createdAt: -1 }).limit(5);
    const recentTransactions = await Transaction.find()
      .populate("account", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      counts: {
        vehicles: vehicleCount,
        lowStockVehicles,
        energyProducts: energyCount,
        shopItems: shopCount,
        totalOrders,
        pendingOrders,
        newMessages,
        investors: investorCount,
        pendingTransactions,
      },
      revenue: revenueAgg[0]?.total || 0,
      recentOrders,
      recentMessages,
      recentTransactions,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
