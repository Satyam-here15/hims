
import "dotenv/config";

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import User from "../models/User.js";

const demoUsers = [
  {
    name: "Hospital Administrator",
    email: "admin@hims.demo",
    password: process.env.SEED_ADMIN_PASSWORD,
    role: "Admin",
  },
  {
    name: "Hospital Receptionist",
    email: "reception@hims.demo",
    password: process.env.SEED_RECEPTION_PASSWORD,
    role: "Reception",
  },
  {
    name: "Dr. Demo Sharma",
    email: "doctor@hims.demo",
    password: process.env.SEED_DOCTOR_PASSWORD,
    role: "Doctor",
  },
  {
    name: "Billing Officer",
    email: "billing@hims.demo",
    password: process.env.SEED_BILLING_PASSWORD,
    role: "Billing",
  },
];

const seedDatabase = async () => {
  try {
    // Validate demo passwords
    for (const user of demoUsers) {
      if (
        !user.password ||
        user.password.length < 8 ||
        Buffer.byteLength(user.password, "utf8") > 72
      ) {
        throw new Error(
          `Invalid seed password for ${user.role}`
        );
      }
    }

    await connectDB();

    // Ensure unique indexes are ready
    await User.init();

    for (const demoUser of demoUsers) {
      const existingUser = await User.findOne({
        email: demoUser.email,
      });

      if (existingUser) {
        console.log(
          `User already exists: ${demoUser.email}`
        );

        continue;
      }

      const passwordHash = await bcrypt.hash(
        demoUser.password,
        12
      );

      await User.create({
        name: demoUser.name,
        email: demoUser.email,
        passwordHash,
        role: demoUser.role,
        active: true,
      });

      console.log(
        `Created ${demoUser.role}: ${demoUser.email}`
      );
    }

    console.log("Database seeding completed");
  } catch (error) {
    console.error("Seeding failed:", error.message);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
