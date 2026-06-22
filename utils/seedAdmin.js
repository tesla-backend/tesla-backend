require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const email = (process.env.SEED_ADMIN_EMAIL || "").toLowerCase().trim();
    const password = process.env.SEED_ADMIN_PASSWORD;
    const name = process.env.SEED_ADMIN_NAME || "Admin";

    if (!email || !password) {
      console.error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in your .env before seeding.");
      process.exit(1);
    }

    const existing = await Admin.findOne({ email });
    if (existing) {
      console.log(`Admin already exists for ${email}. No changes made.`);
      process.exit(0);
    }

    const admin = await Admin.create({ name, email, password, role: "superadmin" });
    console.log(`Admin created successfully: ${admin.email}`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exit(1);
  }
};

run();
