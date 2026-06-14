import dotenv from "dotenv";

// Load variables from .env file into process.env
dotenv.config();

// Default to "development" if not set, so CORS and error-handler
// behavior (which branch on NODE_ENV === "production") are predictable
// instead of silently defaulting to the permissive dev mode.
process.env.NODE_ENV = process.env.NODE_ENV || "development";

export const validateEnv = () => {
  // Yeh wo variables hain jo system ko chalane ke liye 100% zaroori hain
  const requiredVariables = ["PORT", "MONGODB_URI", "JWT_SECRET", "CLIENT_URL"];
  const missingVariables = [];

  requiredVariables.forEach((variable) => {
    if (!process.env[variable]) {
      missingVariables.push(variable);
    }
  });

  if (missingVariables.length > 0) {
    console.error(
      `Missing environment variables: ${missingVariables.join(", ")}`,
    );
    process.exit(1); // Stop the server immediately if variables are missing
  }

  console.log("Environment variables validated successfully.");
};
