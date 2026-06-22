const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    subject: { type: String, default: "" },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["General Contact", "Sales", "Service", "Investor Relations", "Careers", "Press"],
      default: "General Contact",
    },
    status: { type: String, enum: ["New", "Read", "Responded"], default: "New" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ContactMessage", contactMessageSchema);
