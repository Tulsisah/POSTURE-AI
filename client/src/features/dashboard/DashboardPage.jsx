import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { coreApi } from "../../shared/api/coreApi";
import ScoreHistory from "./ScoreHistory";
import ResultsPanel from "../analysis/ResultsPanel";

export default function DashboardPage() {
  const [history, setHistory] = useState([]); // full reports history
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState("overallScore");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 1. Fetch progress analytics (stats)
        const analyticsRes = await coreApi.get("/progress/analytics");
        setStats(analyticsRes.data.data.stats);

        // 2. Fetch full reports list for details and charts (fetching up to 100 scans for history/charts)
        const reportsRes = await coreApi.get("/reports?limit=100");
        setHistory(reportsRes.data.reports || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError("Failed to load your progress history.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Format chart data from oldest to newest
  const chartData = [...history]
    .reverse()
    .map((report) => ({
      createdAt: report.createdAt,
      overallScore: report.overallScore,
      neck_angle: report.angles?.neck_angle || 0,
      trunk_angle: report.angles?.trunk_angle || 0,
      shoulder_tilt: report.angles?.shoulder_tilt || 0,
      hip_tilt: report.angles?.hip_tilt || 0,
      spine_tilt: report.angles?.spine_tilt || 0,
    }));

  const metricNames = {
    overallScore: "Posture Score",
    neck_angle: "Neck Angle (CVA)",
    trunk_angle: "Trunk Lean",
    shoulder_tilt: "Shoulder Tilt",
    hip_tilt: "Hip Tilt",
    spine_tilt: "Spine Lateral Lean",
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Your Progress Dashboard
          </h1>
          <Link
            to="/"
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm text-center"
          >
            + New Analysis
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg font-medium border border-red-100">
            {error}
          </div>
        )}

        {/* Stats Cards Section */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
              <h3 className="text-gray-500 font-medium mb-2">
                Total Posture Scans
              </h3>
              <p className="text-4xl font-extrabold text-gray-900">
                {stats.totalReports}
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
              <h3 className="text-gray-500 font-medium mb-2">AI Feedback</h3>
              <p className="text-xl font-semibold text-blue-600">
                {stats.progressMessage}
              </p>
            </div>
          </div>
        )}

        {/* Recharts: Posture Trend Line Chart with Metric Selector */}
        {chartData.length > 0 ? (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Posture Progress Trend
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Track:</span>
                <select
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="overallScore">Overall Posture Score</option>
                  <option value="neck_angle">Neck Angle Deviation</option>
                  <option value="trunk_angle">Trunk Lean Deviation</option>
                  <option value="shoulder_tilt">Shoulder Tilt</option>
                  <option value="hip_tilt">Hip Tilt</option>
                  <option value="spine_tilt">Spine Lateral Lean</option>
                </select>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e5e7eb"
                  />
                  <XAxis
                    dataKey="createdAt"
                    tickFormatter={(tick) =>
                      new Date(tick).toLocaleDateString()
                    }
                    tick={{ fill: "#6b7280" }}
                    tickMargin={10}
                  />
                  <YAxis domain={selectedMetric === "overallScore" ? [0, 100] : [0, "auto"]} tick={{ fill: "#6b7280" }} />
                  <Tooltip
                    labelFormatter={(label) => new Date(label).toLocaleString()}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey={selectedMetric}
                    name={metricNames[selectedMetric]}
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 5, fill: "#2563eb", strokeWidth: 0 }}
                    activeDot={{ r: 8, fill: "#1d4ed8" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center">
            <p className="text-gray-500 text-lg mb-4">
              No analysis data found yet.
            </p>
            <Link
              to="/"
              className="text-blue-600 font-semibold hover:underline underline-offset-4"
            >
              Take your first posture scan to see your chart!
            </Link>
          </div>
        )}

        {/* Score History past reports */}
        {history.length > 0 && (
          <ScoreHistory 
            history={history} 
            onViewDetails={(report) => setSelectedReport(report)}
          />
        )}
      </div>

      {/* Historical Report View Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-3xl w-full shadow-2xl relative my-8 animate-fade-in">
            <button
              onClick={() => setSelectedReport(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition-colors font-bold z-10"
            >
              ✕
            </button>
            <div className="max-h-[80vh] overflow-y-auto pt-2">
              <ResultsPanel report={selectedReport} originalImage={selectedReport.snapshotUrl} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
