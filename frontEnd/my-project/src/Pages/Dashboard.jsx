/* eslint-disable react-hooks/purity */
import { useState, useEffect } from "react";
import usePlayerLiveData from "../hooks/usePlayerLiveData";
import PlayerHeatmap from "../components/PlayerHeatmap";
import StatBlock from "../components/StatBlock";
import playersJSON from "../players.json";

export default function Dashboard() {
  const [team, setTeam] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const t = Object.keys(playersJSON).map(key => ({
      id: parseInt(key),
      name: playersJSON[key].name,
      number: playersJSON[key].number,
      position: playersJSON[key].position || "N/A",
      image: playersJSON[key].img_url,
      power: playersJSON[key].power || 70, // افتراضي 70%
    }));
    setTeam(t);
    setSelected(t[0]);
  }, []);

  const history = usePlayerLiveData(selected?.id);

  const calcStats = (arr, key) => {
    if (!arr?.length) return { max: 0, min: 0, avg: 0 };
    const values = arr.map(h => h[key]);
    return {
      max: Math.max(...values),
      min: Math.min(...values),
      avg: +(values.reduce((a,b)=>a+b,0)/values.length).toFixed(1),
    };
  };

  const last5MinData = history?.filter(
    h => Date.now() - new Date(h.timestamp).getTime() <= 5 * 60 * 1000
  );

  const speedFull = calcStats(history, "speed");
  const speed5    = calcStats(last5MinData, "speed");

  const accFull = calcStats(history, "acceleration");
  const acc5    = calcStats(last5MinData, "acceleration");

  const hrFull = calcStats(history, "heartRate");
  const hr5    = calcStats(last5MinData, "heartRate");

  // time axis كل 3 ثواني
  const labels = history?.map((_, i) => i * 3);

  if (!selected) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* SIDEBAR */}
      <div
        className={`bg-gray-800 h-full p-2 transition-all duration-300
        ${sidebarOpen ? "w-56" : "w-20"} relative`}
      >
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-2 right-2 bg-cyan-600 px-2 py-1 rounded text-xs"
        >
          {sidebarOpen ? "<<" : ">>"}
        </button>

        <div className="mt-10 flex flex-col gap-2 overflow-y-auto">
          {team.map(player => (
            <div
              key={player.id}
              onClick={() => setSelected(player)}
              className={`flex items-center gap-2 p-2 rounded cursor-pointer
                hover:bg-cyan-600
                ${player.id === selected.id ? "bg-cyan-700" : ""}`}
            >
              <img
                src={player.image}
                alt={player.name}
                className="w-12 h-12 rounded-full border-2 border-cyan-400"
              />
              {sidebarOpen && (
                <div className="text-xs flex-1">
                  <div className="font-bold">{player.name}</div>
                  <div className="text-gray-400">
                    #{player.number} - {player.position}
                  </div>
                  {/* POWER BAR */}
                  <div className="mt-1 w-full bg-gray-700 h-2 rounded overflow-hidden">
                    <div
                      className="h-full rounded transition-all duration-500 bg-cyan-500"
                      style={{ width: `${player.power}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div
        className={`flex-1 p-4 transition-all duration-300
        ${sidebarOpen ? "ml-6" : "ml-8"}`}
      >
        {/* GRID LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-11 w-full">

          {/* STATS COLUMN */}
          <div className="lg:col-span-5 flex flex-col gap-4">

            {/* PLAYER CARD */}
            <div className="bg-gray-800 p-3 rounded">
              <div className="flex items-center gap-3">
                <img
                  src={selected.image}
                  className="w-12 h-12 rounded-full border-2 border-cyan-400"
                />
                <div className="flex-1 text-xs">
                  <div className="font-bold">{selected.name}</div>
                  <div className="text-gray-400">
                    #{selected.number} - {selected.position}
                  </div>
                  {/* POWER BAR */}
                  <div className="mt-1 w-full bg-gray-700 h-2 rounded overflow-hidden">
                    <div
                      className="h-full rounded transition-all duration-500 bg-cyan-500"
                      style={{ width: `${selected.power}%` }}
                    />
                  </div>
                </div>
                <button className="bg-cyan-600 px-3 py-1 rounded text-xs">
                  FULL MATCH
                </button>
              </div>
            </div>

            {/* CHARTS */}
            <StatBlock
              title="Speed (km/h)"
              data={history?.map(h => Math.max(0, h.speed))}
              labels={labels}
              color="#3b82f6"
              full={speedFull}
              last={speed5}
              noNegative={true}
            />

            <StatBlock
              title="Acceleration"
              data={history?.map(h => h.acceleration)}
              labels={labels}
              color="#22c55e"
              full={accFull}
              last={acc5}
            />

            <StatBlock
              title="Heart Rate"
              data={history?.map(h => Math.max(0, h.heartRate))}
              labels={labels}
              color="#ef4444"
              full={hrFull}
              last={hr5}
              noNegative={true}
            />
          </div>

          {/* HEATMAP COLUMN */}
          <div className="lg:col-span-7 flex justify-end items-start mt-4 lg:mt-2">
            <PlayerHeatmap history={history} height={800} />
          </div>

        </div>
      </div>
    </div>
  );
}
