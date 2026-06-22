const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
      country: { type: String, default: "" },
    },
    itemType: {
      type: String,
      enum: ["vehicle", "energy", "shop", "fsd", "reservation"],
      required: true,
    },
    itemName: { type: String, required: true },
    itemRef: { type: mongoose.Schema.Types.ObjectId, refPath: "itemModel" },
    itemModel: { type: String, enum: ["Vehicle", "EnergyProduct", "ShopItem"] },
    quantity: { type: Number, default: 1 },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    payment: {
      method: { type: String, enum: ["BTC", "ETH", "USDT"], default: "BTC" },
      walletAddressUsed: { type: String, default: "" },
      txHash: { type: String, default: "" },
      proofImage: { type: String, default: "" }, // url/base64 of payment screenshot
    },
    status: {
      type: String,
      enum: ["Pending Payment", "Payment Submitted", "Confirmed", "Processing", "Shipped/Scheduled", "Completed", "Cancelled"],
      default: "Pending Payment",
    },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model("Order", orderSchema);
