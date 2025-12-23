import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function StockLikeChart({ data, dataKey, color }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

        <XAxis
          dataKey="timestamp"
          type="number"
          domain={["dataMin", "dataMax"]}
          hide
        />

        <YAxis domain={["auto", "auto"]} />

        <Tooltip
          labelFormatter={(v) =>
            new Date(v).toLocaleTimeString()
          }
        />

        <Line
          type="linear"
          dataKey={dataKey}
          stroke={color}
          strokeWidth={2}
          dot={false}
          isAnimationActive
          animationDuration={300}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
