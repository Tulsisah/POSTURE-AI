import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const User = mongoose.model("TestUser", userSchema);

async function run() {
  await mongoose.connect("mongodb://localhost:27017/test_db");
  try {
    const user = await User.create({ name: "Test", password: "password" });
    console.log("User created:", user);
  } catch (e) {
    console.error("Error creating user:", e);
  }
  process.exit(0);
}

run();
