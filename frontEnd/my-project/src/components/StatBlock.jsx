// StatBlock.jsx
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

export default function StatBlock({ title, data, labels, color, full, last }) {

  const maxAbs = Math.max(
    Math.abs(full.max),
    Math.abs(full.min),
    Math.abs(last.max),
    Math.abs(last.min),
    1
  );

  const calcBar = (val) => {
    const width = (Math.abs(val) / maxAbs) * 50; // 50% لكل جانب
    return {
      width: `${width}%`,
      side: val >= 0 ? "left" : "right",
    };
  };

  return (
    <div className="bg-gray-800 p-1 rounded shadow-lg lg:px-32    ">
      <h3 className="text-sm font-bold mb-1">{title}</h3>

      {/* Line chart */}
      <Line
        data={{
          labels,
          datasets: [{
            data,
            borderColor: color,
            tension: 0.3,
            pointRadius: 2, // نقاط صغيرة
            pointHoverRadius: 4,
            pointBackgroundColor: color,
            segment: {
              borderColor: ctx => ctx.p0.parsed.y < 0 && ctx.p1.parsed.y < 0 ? "#ef4444" : color
            }
          }]
        }}
        options={{
          plugins: { legend: { display: false } },
          elements: { point: { radius: 2 } },
          scales: {
            x: { ticks: { font: { size: 12 } } },
            y: { ticks: { font: { size: 8 } } }
          }
        }}
        height={90}
      />

      {/* Mini bars FULL / LAST */}
      <div className="mt-2">
        {["max","avg","min"].map(k => {
          const fullB = calcBar(full[k]);
          const lastB = calcBar(last[k]);
          return (
            <div key={k} className="flex items-center gap-2 text-[10px]">
              <span className="w-8 uppercase">{k}</span>

              <div className="relative flex-1 h-2 bg-gray-700 rounded overflow-hidden">
                {/* ZERO line */}
                <div className="absolute left-1/2 top-0 w-[1px] h-full bg-gray-400" />

                {/* Full match */}
                <div
                  className="absolute top-0 h-full transition-all duration-700 opacity-30 rounded"
                  style={{
                    backgroundColor: color,
                    width: fullB.width,
                    [fullB.side]: "60%",
                  }}
                />

                {/* Last 5 min */}
                <div
                  className="absolute top-0 h-full transition-all duration-700 rounded"
                  style={{
                    backgroundColor: color,
                    width: lastB.width,
                    [lastB.side]: "50%",
                  }}
                />
              </div>

              <span className="w-10 text-right">{last[k]}</span>
            </div>
          )
        })}
      </div>
    </div>
  );
}
