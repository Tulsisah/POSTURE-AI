import Report from "../../shared/models/Report.model.js";

export const getDashboardAnalytics = async (userId) => {
  // 1. Fetch the last 10 reports for the chart
  const recentReports = await Report.find({ user: userId })
    .sort({ createdAt: -1 }) // Get newest first
    .limit(10)
    .select("overallScore createdAt detectedIssues");

  // Chart UI requires data from oldest to newest (left to right)
  const chartData = recentReports.reverse();

  // 2. Calculate basic progress stats
  let progressMessage = "Keep working on your posture!";
  let scoreDifference = 0;

  if (chartData.length >= 2) {
    const latestScore = chartData[chartData.length - 1].overallScore;
    const previousScore = chartData[chartData.length - 2].overallScore;
    scoreDifference = latestScore - previousScore;

    if (scoreDifference > 0) {
      progressMessage = "Great job! Your posture score is improving. 📈";
    } else if (scoreDifference < 0) {
      progressMessage =
        "Your score dropped slightly. Remember to do your exercises! 📉";
    } else {
      progressMessage = "You are maintaining your posture well. ⚖️";
    }
  }

  return {
    chartData,
    stats: {
      totalReports: await Report.countDocuments({ user: userId }),
      scoreDifference,
      progressMessage,
    },
  };
};
