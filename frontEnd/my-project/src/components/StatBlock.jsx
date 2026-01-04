import { Line } from "react-chartjs-2";
import { useMemo } from "react";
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

const formatTime = (sec) => {
  if (sec === null || sec === undefined) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export default function StatBlock({
  title,
  data = [],
  labels = [],
  color = "#3b82f6",
  full = { max: 0, avg: 0, min: 0 },
  last = { max: 0, avg: 0, min: 0 },
  noNegative = false,
}) {
  const MAX_POINTS = 36;

  const chartData = useMemo(() => {
    const sliced = data.slice(-MAX_POINTS);
    return noNegative ? sliced.map(v => Math.max(0, v)) : sliced;
  }, [data, noNegative]);

  const chartLabels = useMemo(() => labels.slice(-MAX_POINTS), [labels]);

  const maxAbs = Math.max(
    Math.abs(full.max),
    Math.abs(full.min),
    Math.abs(last.max),
    Math.abs(last.min),
    1
  );

  const calcWidth = (val) => `${(Math.abs(val) / maxAbs) * 100}%`;

  return (
    <div className="bg-gray-800 p-3 rounded-xl shadow-lg w-full md:w-[750px]">
      <h3 className="text-sm font-bold mb-2">{title}</h3>

      <div className="w-full h-[90px]">
        <Line
          data={{
            labels: chartLabels,
            datasets: [
              {
                data: chartData,
                borderColor: color,
                backgroundColor: color,
                tension: 0.35,
                borderWidth: 2,
                pointRadius: 3,
                pointHoverRadius: 5,
                pointBackgroundColor: color,
              },
            ],
          }}
          options={{
            animation: false,
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  title: (items) => formatTime(items[0].label),
                },
              },
            },
            scales: {
              x: {
                ticks: {
                  color: "#9ca3af",
                  autoSkip: false,
                  callback: (value, index) =>
                    index % 6 === 0 ? formatTime(value) : "",
                },
                grid: { display: false },
              },
              y: {
                beginAtZero: noNegative,
                ticks: { color: "#9ca3af", font: { size: 10 } },
                grid: { color: "rgba(255,255,255,0.05)" },
              },
            },
          }}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-4 text-[11px]">
        {["max", "avg", "min"].map((k) => (
          <div key={k} className="space-y-2">
            <div className="text-center text-gray-400 uppercase text-[10px]">{k}</div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">FULL</span>
                <span>{full[k]}</span>
              </div>
              <div className="h-2 bg-gray-700 rounded overflow-hidden">
                <div
                  className="h-full rounded"
                  style={{ width: calcWidth(full[k]), backgroundColor: color, opacity: 0.35 }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">LAST</span>
                <span>{last[k]}</span>
              </div>
              <div className="h-2 bg-gray-700 rounded overflow-hidden">
                <div
                  className="h-full rounded"
                  style={{ width: calcWidth(last[k]), backgroundColor: color }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
