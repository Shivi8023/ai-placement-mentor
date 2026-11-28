import mongoose from "mongoose";

// MongoDB se connect karne ka async function
const connectDB = async () => {
  try {
    // Mongoose connection string .env file se uthayega
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Agar database hi connect nahi hua toh server band kar dena safe hai
    process.exit(1);
  }
};

export default connectDB;