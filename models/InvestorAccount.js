const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const investorAccountSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // investor portal login (optional use)
    balance: { type: Number, default: 0 }, // current cash balance (USD)
    shares: { type: Number, default: 0 }, // simulated TSLA shares held
    totalDeposited: { type: Number, default: 0 },
    totalWithdrawn: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Suspended"], default: "Active" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

investorAccountSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

investorAccountSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

investorAccountSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("InvestorAccount", investorAccountSchema);
