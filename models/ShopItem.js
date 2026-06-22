const mongoose = require("mongoose");

const shopItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: "Accessories" },
    price: { type: Number, required: true },
    image: { type: String, default: "" },
    icon: { type: String, default: "🛒" },
    stock: { type: Number, default: 0 },
    description: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ShopItem", shopItemSchema);
