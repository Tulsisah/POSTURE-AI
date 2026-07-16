import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import { connectDB } from "./shared/config/db.js";
import { validateEnv } from "./shared/config/env.js";
import { notFound, errorHandler } from "./shared/middleware/errorHandler.js";
import { apiLimiter, authLimiter } from "./shared/middleware/rateLimiter.js";

// Feature Routes
import authRoutes from "./features/auth/auth.router.js";
import reportsRoutes from "./features/reports/reports.router.js";
import progressRoutes from "./features/progress/progress.router.js";

// 1. Validate Environment Variables (.env check)
validateEnv();

// 2. Connect to MongoDB
connectDB();

const app = express();
app.set("trust proxy", 1); // Trust first proxy (Render load balancer) to ensure rate limiter tracks actual client IP
app.use(helmet());

// 3. Global Middlewares
app.use(express.json({ limit: "50mb" })); // Parse incoming JSON data
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(
  cors({
    origin: (origin, callback) => {
      const clientUrl = process.env.CLIENT_URL;
      // Allow requests with no origin (like mobile apps, curl, or server-to-server calls)
      // or if not in production mode.
      if (!origin || process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }
      
      const allowedOrigins = clientUrl ? clientUrl.split(",") : [];
      if (allowedOrigins.includes(origin) || origin === clientUrl) {
        return callback(null, true);
      }
      
      return callback(new Error(`Blocked by CORS: origin ${origin} is not allowed.`));
    },
    credentials: true,
  }),
);
app.use(morgan("dev")); // Log API requests in terminal

// Apply global rate limiting to all /api routes to prevent spam
app.use("/api", apiLimiter);

// 4. Mount Feature Routes
app.use("/api/auth", authLimiter, authRoutes); // Stricter limit on auth routes
app.use("/api/reports", reportsRoutes);
app.use("/api/progress", progressRoutes);

// Base Health Check Route
app.get("/", (req, res) => {
  res.json({ message: "Posture Guide API is running seamlessly! 🚀" });
});

// 5. Error Handling Middlewares (Must be at the very bottom)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
