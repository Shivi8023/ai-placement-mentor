import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.model.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for Admin seeding...");

    const adminEmail = "admin@placementmentor.com";
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("⚠️ Admin already exists:", adminEmail);
      process.exit(0);
    }

    await User.create({
      name: "Super Admin",
      email: adminEmail,
      password: "Admin@12345", // Pehli baar login ke baad change kar sakte hain
      role: "admin",
      profile: {
        targetRole: "Platform Administrator",
        bio: "System Administrator for AI Placement Mentor",
      },
    });

    console.log("✅ Admin created successfully!");
    console.log("📧 Email:", adminEmail);
    console.log("🔑 Password: Admin@12345");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating admin:", error.message);
    process.exit(1);
  }
};

createAdmin();