const mongoose = require("mongoose");

const energyProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // "Powerwall 3"
    type: { type: String, required: true }, // "Home Battery System"
    price: { type: Number, default: 0 }, // 0 allowed for "inquire" items like Megapack
    priceLabel: { type: String, default: "" }, // e.g. "$0 down" override display
    image: { type: String, default: "" },
    icon: { type: String, default: "⚡" },
    stock: { type: Number, default: 0 },
    specs: [
      {
        label: { type: String },
        value: { type: String },
      },
    ],
    description: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("EnergyProduct", energyProductSchema);
