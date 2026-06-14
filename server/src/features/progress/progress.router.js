import express from "express";
import { protect } from "../../shared/middleware/authGuard.js";
import * as progressService from "./progress.service.js";

const router = express.Router();

// Apply auth middleware
router.use(protect);

// Route: GET /api/progress/analytics
router.get("/analytics", async (req, res) => {
  try {
    const userId = req.user._id;

    // Call the service to get formatted dashboard data
    const analyticsData = await progressService.getDashboardAnalytics(userId);

    res.status(200).json({
      success: true,
      data: analyticsData,
    });
  } catch (error) {
    console.error("Progress API Error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch progress data" });
  }
});

export default router;
