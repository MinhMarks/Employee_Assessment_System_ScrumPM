import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const createUser = async () => {
  try {
    // Chọn database cụ thể
    const DATABASE_NAME = "employee_assessment";
    
    // Connect với dbName option
    await mongoose.connect(process.env.MONGO_URL, { 
      dbName: DATABASE_NAME 
    });
    
    console.log("✅ Connected to MongoDB");
    console.log("📁 Database:", mongoose.connection.name);
    console.log("📁 Collection: users");

    // Import model SAU KHI đã connect
    const User = (await import("./src/models/User.js")).default;

    const passwordHash = await bcrypt.hash("123456", 10);
    
    const user = await User.create({
      username: "admin",
      passwordHash: passwordHash,
      fullName: "Admin User",
      email: "admin@example.com",
      department: "IT",
      position: "Manager",
      role: "supervisor"
    });

    console.log("✅ User created successfully:");
    console.log({
      username: user.username,
      email: user.email,
      role: user.role
    });
    console.log("\n🔑 Login credentials:");
    console.log("username: admin");
    console.log("password: 123456");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

createUser();
