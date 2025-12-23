import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from "recharts";

export default function Charts({ data }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

      {/* Line Chart */}
      <div className="bg-gray-800 p-6 rounded-xl">
        <h3 className="mb-4 text-lg font-semibold">
          Performance Over Time
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <XAxis hide />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="stamina"
              stroke="#22c55e"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div className="bg-gray-800 p-6 rounded-xl">
        <h3 className="mb-4 text-lg font-semibold">
          Speed vs Heart Rate
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data.slice(-5)}>
            <XAxis hide />
            <YAxis />
            <Tooltip />
            <Bar dataKey="speed" fill="#38bdf8" />
            <Bar dataKey="heartRate" fill="#f87171" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radial Chart */}
      <div className="bg-gray-800 p-6 rounded-xl flex flex-col items-center">
        <h3 className="mb-4 text-lg font-semibold">Score</h3>
        <ResponsiveContainer width="100%" height={250}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            barSize={15}
            data={[
              {
                name: "Score",
                value: data[data.length - 1]?.score * 10,
              },
            ]}
          >
            <RadialBar
              dataKey="value"
              fill="#22c55e"
              cornerRadius={10}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <p className="mt-2 text-2xl font-bold">
          {data[data.length - 1]?.score}/10
        </p>
      </div>

    </div>
  );
}
