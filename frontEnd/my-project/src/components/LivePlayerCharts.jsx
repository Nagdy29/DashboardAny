import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function LivePlayerCharts({ history }) {
  if (!history || history.length === 0) return null;

  // format timestamp for X axis
  const formattedData = history.map(h => ({
    ...h,
    timestampLabel: new Date(h.timestamp).toLocaleTimeString(),
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
      {/* Speed */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-2">Speed (m/s)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={formattedData}>
            <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
            <XAxis dataKey="timestampLabel" tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="speed" stroke="#22c55e" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Heart Rate */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-2">Heart Rate (bpm)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={formattedData}>
            <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
            <XAxis dataKey="timestampLabel" tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="heartRate" stroke="#f87171" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Acceleration */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-2">Acceleration (m/s²)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={formattedData}>
            <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
            <XAxis dataKey="timestampLabel" tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="acceleration" stroke="#38bdf8" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
