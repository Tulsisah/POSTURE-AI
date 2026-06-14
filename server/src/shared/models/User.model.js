import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // Default database queries me password return nahi hoga
    },
  },
  { timestamps: true }, // Automatically adds createdAt and updatedAt fields
);

// Mongoose Pre-save Hook: Password ko DB mein save hone se pehle hash (encrypt) karna
userSchema.pre("save", async function (next) {
  // Agar password modify nahi hua hai, toh aage badho
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance Method: Login ke time entered password ko hashed password se compare karna
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);
