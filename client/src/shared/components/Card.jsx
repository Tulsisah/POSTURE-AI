export default function Card({ children, className = "", noPadding = false }) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}
    >
      <div className={`${noPadding ? "" : "p-6"}`}>{children}</div>
    </div>
  );
}
