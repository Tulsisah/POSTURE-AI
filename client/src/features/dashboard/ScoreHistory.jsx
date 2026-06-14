import { useState } from "react";

export default function ScoreHistory({ history, onViewDetails }) {
  const [displayCount, setDisplayCount] = useState(10);

  if (!history || history.length === 0) {
    return null;
  }

  const visibleHistory = history.slice(0, displayCount);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Past Analyses</h3>
      </div>
      <div className="divide-y divide-gray-100">
        {visibleHistory.map((report) => (
          <div
            key={report._id}
            className="p-6 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-sm font-medium text-gray-500">
                  {new Date(report.createdAt).toLocaleDateString("en-US", {
                    weekday: "short",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium capitalize">
                  {report.angles?.profile || "Standing"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {report.detectedIssues?.slice(0, 2).map((issue, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
                  >
                    {issue.issueName}
                  </span>
                ))}
                {report.detectedIssues?.length > 2 && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                    +{report.detectedIssues.length - 2} more
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Score</div>
                <div
                  className={`text-2xl font-bold ${
                    report.overallScore > 75
                      ? "text-green-500"
                      : report.overallScore > 50
                        ? "text-yellow-500"
                        : "text-red-500"
                  }`}
                >
                  {report.overallScore}
                </div>
              </div>
              <button 
                onClick={() => onViewDetails && onViewDetails(report)}
                className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors text-sm font-medium"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
      {history.length > displayCount && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-center">
          <button
            onClick={() => setDisplayCount((prev) => prev + 10)}
            className="px-4 py-2 bg-white border border-gray-200 text-blue-600 hover:bg-blue-50 text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            Load More (Showing {displayCount} of {history.length})
          </button>
        </div>
      )}
    </div>
  );
}
