import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { User } from "./models/User.js";

const uri = process.env.MONGODB_URI;
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;

if (!uri) {
  console.error("Fatal: MONGODB_URI environment variable is not set.");
  process.exit(1);
}

if (!adminEmail) {
  console.error("Fatal: ADMIN_EMAIL environment variable is missing.");
  process.exit(1);
}

if (!adminPassword) {
  console.error("Fatal: ADMIN_PASSWORD environment variable is missing.");
  process.exit(1);
}

if (adminPassword.length < 8 || Buffer.byteLength(adminPassword, "utf8") > 72) {
  console.error("Fatal: ADMIN_PASSWORD must be between 8 characters and 72 bytes.");
  process.exit(1);
}

async function seedAdmin() {
  try {
    await mongoose.connect(uri);
    await User.init();

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const admin = await User.findOneAndUpdate(
      { email: adminEmail },
      { email: adminEmail, passwordHash, role: "admin" },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    console.log(`Administrator ready: ${admin.email} (role: ${admin.role})`);
  } catch (err) {
    console.error("Admin seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();