import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    // process.env.MONGODB_URI tumhari .env file se aayega
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(` MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit process with failure code 1
  }
};
