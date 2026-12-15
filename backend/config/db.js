
import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured");
  }

  const connection = await mongoose.connect(
    process.env.MONGO_URI,
    {
      serverSelectionTimeoutMS: 5000,
    }
  );

  console.log(`MongoDB connected: ${connection.connection.host}`);
  console.log(`Database: ${connection.connection.name}`);
};

export default connectDB;