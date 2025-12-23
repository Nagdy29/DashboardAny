import {
  LineChart,
  Line,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

export default function MiniSparkChart({
  data,
  dataKey,
  color,
  threshold,
  thresholdColor = "#facc15",
}) {
  return (
    <ResponsiveContainer width="100%" height={50}>
      <LineChart data={data}>
        {/* Threshold line */}
        {threshold !== undefined && (
          <ReferenceLine
            y={threshold}
            stroke={thresholdColor}
            strokeDasharray="3 3"
          />
        )}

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
