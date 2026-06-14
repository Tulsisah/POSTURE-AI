import * as authService from "./auth.service.js";

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, otp } = req.body;

    // Basic validation: name + password are always required, and the
    // user must provide EITHER an email OR a phone number (matching
    // authService.registerUser, which supports phone+OTP signup with
    // no email at all). Requiring email unconditionally previously
    // broke the entire phone/OTP registration flow.
    if (!name || !password || (!email && !phone)) {
      return res
        .status(400)
        .json({
          message:
            "Please provide your name, password, and either an email address or mobile number.",
        });
    }

    const result = await authService.registerUser({ name, email, password, phone, otp });

    res.status(201).json({
      success: true,
      user: {
        id: result._id,
        name: result.name,
        email: result.email,
        phone: result.phone,
      },
      token: result.token,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: "Phone number is required." });
    }
    const otp = await authService.sendOtp(phone);

    const response = {
      success: true,
      message: "OTP sent successfully.",
    };

    // SECURITY: Never echo the OTP back to the client in production.
    // The OTP is only printed to the server console (see auth.service.js).
    // Returning it here would let anyone verify any phone number without
    // ever receiving the SMS, completely defeating the verification step.
    if (process.env.NODE_ENV !== "production") {
      response.otp = otp; // Dev aid only
      response.message = "OTP sent successfully (dev mode: returned in response).";
    }

    res.status(200).json(response);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password." });
    }

    const result = await authService.loginUser(email, password);

    res.status(200).json({
      success: true,
      user: {
        id: result._id,
        name: result.name,
        email: result.email,
      },
      token: result.token,
    });
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
};
