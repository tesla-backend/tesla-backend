const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g. "Model S"
    tagline: { type: String, default: "" }, // e.g. "Plaid — The pinnacle of performance"
    category: { type: String, required: true }, // Sedan, SUV, Pickup Truck, Supercar, Commercial Transport
    price: { type: Number, required: true },
    image: { type: String, default: "" },
    stock: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ["In Stock", "Low Stock", "Out of Stock", "Pre-Order Only"],
      default: "In Stock",
    },
    specs: {
      acceleration: { type: String, default: "" }, // "0-60 mph"
      range: { type: String, default: "" },
      power: { type: String, default: "" },
    },
    description: { type: String, default: "" },
    featured: { type: Boolean, default: true }, // shown on storefront
  },
  { timestamps: true }
);

// Auto status based on stock if not manually overridden as Pre-Order
vehicleSchema.pre("save", function (next) {
  if (this.status !== "Pre-Order Only") {
    if (this.stock <= 0) this.status = "Out of Stock";
    else if (this.stock <= 15) this.status = "Low Stock";
    else this.status = "In Stock";
  }
  next();
});

module.exports = mongoose.model("Vehicle", vehicleSchema);
