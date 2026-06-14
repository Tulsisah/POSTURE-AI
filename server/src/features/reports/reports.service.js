import Report from "../../shared/models/Report.model.js";

// Create a new report after AI analysis
export const createReport = async (userId, reportData) => {
  const { overallScore, detectedIssues, recommendations, snapshotUrl, landmarks, angles } =
    reportData;

  const newReport = await Report.create({
    user: userId,
    overallScore,
    detectedIssues,
    recommendations,
    snapshotUrl, 
    landmarks,
    angles,
  });

  return newReport;
};

// Fetch a page of reports for a specific user (sorted by newest first)
export const getUserReports = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [reports, total] = await Promise.all([
    Report.find({ user: userId })
      .sort({ createdAt: -1 }) // -1 means descending order (newest first)
      .skip(skip)
      .limit(limit)
      .select("-__v"), // Exclude Mongoose version key
    Report.countDocuments({ user: userId }),
  ]);

  return { reports, total };
};

// Fetch a specific report by its ID (ensuring it belongs to the requesting user)
export const getReportById = async (reportId, userId) => {
  const report = await Report.findOne({ _id: reportId, user: userId });

  if (!report) {
    throw new Error("Report not found or unauthorized access");
  }

  return report;
};
