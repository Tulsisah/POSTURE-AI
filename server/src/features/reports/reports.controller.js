import * as reportsService from "./reports.service.js";

export const saveReport = async (req, res) => {
  try {
    // req.user._id is populated by the authGuard middleware
    const userId = req.user._id;
    const reportData = req.body;

    // Basic validation
    if (reportData.overallScore === undefined || !reportData.detectedIssues) {
      return res
        .status(400)
        .json({ message: "Incomplete report data provided." });
    }

    const savedReport = await reportsService.createReport(userId, reportData);

    res.status(201).json({
      success: true,
      report: savedReport,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllReports = async (req, res) => {
  try {
    const userId = req.user._id;

    // Pagination: defaults to page 1, 10 per page. Caps `limit` at 50
    // so a malicious/huge query param can't force one giant query.
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const { reports, total } = await reportsService.getUserReports(userId, page, limit);

    res.status(200).json({
      success: true,
      count: reports.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      reports,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSingleReport = async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user._id;

    const report = await reportsService.getReportById(reportId, userId);

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};
