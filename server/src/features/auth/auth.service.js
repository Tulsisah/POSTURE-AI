import jwt from "jsonwebtoken";
import User from "../../shared/models/User.model.js";

// Helper function to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    // 30-day tokens give a leaked/stolen token a month of valid access
    // with no revocation mechanism (JWTs are stateless). 7 days is a
    // safer default for a single-token (no refresh-token) setup.
    expiresIn: "7d",
  });
};

// In-memory OTP Store: Maps phone numbers to { otp, expiresAt }
const otpStore = new Map();

export const sendOtp = async (phone) => {
  if (!phone) {
    throw new Error("Phone number is required to send OTP.");
  }

  // Format validation (basic check)
  if (!/^\+?[0-9]{10,15}$/.test(phone)) {
    throw new Error("Please enter a valid phone number.");
  }

  // Check if phone already registered
  const phoneExists = await User.findOne({ phone });
  if (phoneExists) {
    throw new Error("This mobile number is already registered.");
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes validity

  otpStore.set(phone, { otp, expiresAt });

  console.log(`\n======================================================`);
  console.log(`[OTP SERVICE] Send OTP: ${otp} to Mobile: ${phone}`);
  console.log(`======================================================\n`);

  return otp; // Return OTP to display in frontend development mode
};

export const registerUser = async (userData) => {
  const { name, email, password, phone, otp } = userData;

  if (!email && !phone) {
    throw new Error("Please provide either an email address or mobile number.");
  }

  // Check if email already exists
  if (email) {
    const userExists = await User.findOne({ email });
    if (userExists) {
      throw new Error("User already exists with this email address.");
    }
  }

  // If phone is provided, verify OTP
  if (phone) {
    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      throw new Error("User already exists with this mobile number.");
    }

    if (!otp) {
      throw new Error("OTP is required for mobile verification.");
    }

    const record = otpStore.get(phone);
    if (!record) {
      throw new Error("No OTP requested for this mobile number.");
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(phone);
      throw new Error("OTP has expired. Please request a new one.");
    }

    if (record.otp !== otp) {
      throw new Error("Incorrect OTP. Please try again.");
    }

    // OTP verified successfully, remove it from store
    otpStore.delete(phone);
  }

  // Create new user (Password hashing is handled in User.model.js pre-save hook)
  const user = await User.create({
    name,
    email: email || undefined,
    password,
    phone: phone || undefined,
  });

  if (!user) {
    throw new Error("Invalid user data received.");
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    token: generateToken(user._id),
  };
};

export const loginUser = async (emailOrPhone, password) => {
  if (!emailOrPhone || !password) {
    throw new Error("Please provide email/phone and password.");
  }

  // Find user by email OR phone and select password
  const user = await User.findOne({
    $or: [
      { email: emailOrPhone.toLowerCase() },
      { phone: emailOrPhone },
    ],
  }).select("+password");

  if (!user) {
    throw new Error("Invalid email/phone or password.");
  }

  // Check if password matches using the instance method defined in User model
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    throw new Error("Invalid email/phone or password.");
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    token: generateToken(user._id),
  };
};
