import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ProgressChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-xl border border-gray-100">
        <p className="text-gray-500 font-medium">
          No progress data available yet.
        </p>
      </div>
    );
  }

  // Format date for X-axis (e.g., "Oct 12")
  const formattedData = data
    .map((item) => ({
      ...item,
      displayDate: new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
    }))
    .reverse(); // Reverse to show oldest to newest left-to-right

  return (
    <div className="h-80 w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-6 px-2">
        Score Trend
      </h3>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart
          data={formattedData}
          margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#f0f0f0"
          />
          <XAxis
            dataKey="displayDate"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            dy={10}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "8px",
              border: "none",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
            }}
            cursor={{
              stroke: "#e5e7eb",
              strokeWidth: 2,
              strokeDasharray: "5 5",
            }}
          />
          <Line
            type="monotone"
            dataKey="overallScore"
            name="Posture Score"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2, fill: "#fff", stroke: "#3b82f6" }}
            activeDot={{ r: 6, fill: "#2563eb" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
