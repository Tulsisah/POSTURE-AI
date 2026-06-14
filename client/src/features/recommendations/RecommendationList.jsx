import { useState } from "react";

export default function RecommendationList({ recommendations }) {
  const [completedItems, setCompletedItems] = useState(new Set());

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const toggleComplete = (id) => {
    const newSet = new Set(completedItems);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setCompletedItems(newSet);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-blue-50 border-b border-blue-100 px-6 py-4">
        <h3 className="text-xl font-bold text-gray-900">Your Action Plan</h3>
        <p className="text-sm text-blue-800 mt-1">
          Complete these exercises daily to correct your detected issues.
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {recommendations.map((rec) => {
          const isDone = completedItems.has(rec.id);

          return (
            <div
              key={rec.id}
              className={`p-6 transition-colors duration-300 ${isDone ? "bg-green-50/30" : "hover:bg-gray-50"}`}
            >
              <div className="flex items-start gap-4">
                {/* Custom Checkbox */}
                <button
                  onClick={() => toggleComplete(rec.id)}
                  className={`mt-1 flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                    isDone
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-gray-300 bg-white hover:border-blue-400"
                  }`}
                >
                  {isDone && (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-4 flex-wrap mb-1">
                    <h4
                      className={`text-lg font-bold ${isDone ? "text-gray-500 line-through" : "text-gray-900"}`}
                    >
                      {rec.name}
                    </h4>
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full uppercase tracking-wide">
                      {rec.type}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {rec.benefits}
                  </p>

                  <div className="flex items-center gap-4 text-sm font-medium text-gray-500 bg-gray-50 px-3 py-2 rounded-lg inline-flex">
                    <span className="flex items-center gap-1.5">
                      <span className="text-blue-500">⏱️</span> {rec.duration}
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-purple-500">🔄</span> {rec.sets}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {completedItems.size === recommendations.length &&
        recommendations.length > 0 && (
          <div className="bg-green-50 p-4 text-center border-t border-green-100 animate-fade-in">
            <p className="text-green-800 font-bold">
              🎉 Amazing job! You've completed your routine for today.
            </p>
          </div>
        )}
    </div>
  );
}
