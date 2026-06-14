import express from "express";
import { register, login, sendOtp } from "./auth.controller.js";

const router = express.Router();

// Route: POST /api/auth/send-otp
router.post("/send-otp", sendOtp);

// Route: POST /api/auth/register
router.post("/register", register);

// Route: POST /api/auth/login
router.post("/login", login);

export default router;
