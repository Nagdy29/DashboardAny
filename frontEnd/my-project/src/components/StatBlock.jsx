// StatBlock.jsx
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip
);

// تحويل الثواني → mm:ss
const formatTime = (sec) => {
  if (!sec && sec !== 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export default function StatBlock({
  title,
  data = [],
  labels = [],
  color,
  full,
  last,
  noNegative = false,
}) {
  const MAX_POINTS = 36;
  const slicedData = data.slice(-MAX_POINTS);
  const slicedLabels = labels.slice(-MAX_POINTS);

  const fixedData = noNegative
    ? slicedData.map(v => Math.max(0, v))
    : slicedData;

  const maxAbs = Math.max(
    Math.abs(full.max),
    Math.abs(full.min),
    Math.abs(last.max),
    Math.abs(last.min),
    1
  );

  const calcWidth = (val) =>
    `${(Math.abs(val) / maxAbs) * 100}%`;

  const isAcceleration = title.toLowerCase().includes("acceleration");

  return (
    <div className="bg-gray-800 p-3 rounded-xl shadow-lg w-full md:w-[750px]">
      <h3 className="text-sm font-bold mb-2">{title}</h3>

      {/* LINE CHART مع نقاط */}
      <div className="w-full h-[90px]">
        <Line
          data={{
            labels: slicedLabels,
            datasets: [
              {
                data: fixedData,
                borderColor: color,
                tension: 0.35,
                pointRadius: 3, // حجم النقاط
                pointHoverRadius: 5,
                showLine: true,  // الخط موجود
                backgroundColor: color,
                borderWidth: 2,
              },
            ],
          }}
          options={{
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
            },
            scales: {
              x: {
                ticks: {
                  color: "#9ca3af",
                  maxRotation: 0,
                  autoSkip: false,
                  callback: (_, i) =>
                    i % 6 === 0 ? formatTime(slicedLabels[i]) : "",
                },
                grid: { display: false },
              },
              y: {
                beginAtZero: noNegative,
                ticks: {
                  color: "#9ca3af",
                  font: { size: 10 },
                  callback: (v) => v.toFixed(1),
                },
                grid: {
                  color: "rgba(255,255,255,0.05)",
                },
              },
            },
          }}
        />
      </div>

      {/* BARS */}
      <div className="mt-3 grid grid-cols-3 gap-4 text-[11px]">
        {["max", "avg", "min"].map((k) => (
          <div key={k} className="space-y-2">
            <div className="text-center text-gray-400 uppercase text-[10px]">
              {k}
            </div>

            {/* FULL */}
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">FULL</span>
                <span>{full[k]}</span>
              </div>
              <div className="h-2 bg-gray-700 rounded overflow-hidden">
                <div
                  className="h-full rounded transition-all duration-500"
                  style={{
                    width: calcWidth(full[k]),
                    backgroundColor: color,
                    opacity: isAcceleration ? 0.35 : 0.35,
                  }}
                />
              </div>
            </div>

            {/* LAST */}
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">LAST</span>
                <span>{last[k]}</span>
              </div>
              <div className="h-2 bg-gray-700 rounded overflow-hidden">
                <div
                  className="h-full rounded transition-all duration-500"
                  style={{
                    width: calcWidth(last[k]),
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
