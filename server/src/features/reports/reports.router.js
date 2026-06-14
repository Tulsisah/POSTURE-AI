import express from "express";
import {
  saveReport,
  getAllReports,
  getSingleReport,
} from "./reports.controller.js";
import { protect } from "../../shared/middleware/authGuard.js";

const router = express.Router();

// Apply the 'protect' middleware to ALL routes in this router
router.use(protect);

// Route: POST /api/reports (Save a new analysis result)
router.post("/", saveReport);

// Route: GET /api/reports (Get full history for the logged-in user)
router.get("/", getAllReports);

// Route: GET /api/reports/:id (Get details of a specific report)
router.get("/:id", getSingleReport);

export default router;
