/* eslint-disable react-hooks/purity */
import { useState, useEffect } from "react";
import usePlayerLiveData from "../hooks/usePlayerLiveData";
import PlayerHeatmap from "../components/PlayerHeatmap";
import StatBlock from "../components/StatBlock";
import playersJSON from "../players.json";

export default function Dashboard() {
  const [team, setTeam] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false); // مقفل افتراضياً

  useEffect(() => {
    const t = Object.keys(playersJSON).map(key => ({
      id: parseInt(key),
      name: playersJSON[key].name,
      number: playersJSON[key].number,
      position: playersJSON[key].position || "N/A",
      image: playersJSON[key].img_url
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

  const last5MinData = history?.filter(h => Date.now() - new Date(h.timestamp).getTime() <= 5*60*1000);

  const speedFull = calcStats(history, "speed");
  const speed5    = calcStats(last5MinData, "speed");

  const accFull = calcStats(history, "acceleration");
  const acc5    = calcStats(last5MinData, "acceleration");

  const hrFull = calcStats(history, "heartRate");
  const hr5    = calcStats(last5MinData, "heartRate");

  const start = history?.[0]?.timestamp;
  const labels = history?.map(h => Math.floor((new Date(h.timestamp)-new Date(start))/60000));

  if (!selected) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col lg:flex-row">

      {/* Sidebar */}
      <div className={`bg-gray-800 text-white h-screen p-2 ${sidebarOpen ? "w-56" : "w-24"} transition-all relative`}>
        <button 
          onClick={()=>setSidebarOpen(!sidebarOpen)} 
          className="absolute top-2 right-2 bg-cyan-600 px-2 py-1 rounded text-xs z-10"
        >
          {sidebarOpen ? "<<" : ">>"}
        </button>

        <div className="overflow-y-auto mt-10 flex flex-col gap-2 h-[calc(100vh-2.5rem)] pr-1
                        scrollbar-thin scrollbar-thumb-transparent hover:scrollbar-thumb-cyan-500 scrollbar-track-transparent
                        transition-all duration-200">
          {team.map(player => (
            <div 
              key={player.id} 
              onClick={()=>setSelected(player)} 
              className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-cyan-600 ${player.id === selected.id ? "bg-cyan-700" : ""}`}
              title={!sidebarOpen ? player.name : ""} // tooltip لما Sidebar مقفول
            >
              <img src={player.image} alt={player.name} className="w-12 h-12 rounded-full border-2 border-cyan-400" />
              {sidebarOpen && (
                <div className="flex flex-col text-xs">
                  <span className="font-bold">{player.name}</span>
                  <span>#{player.number} - {player.position}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 p-4 transition-all ${sidebarOpen ? "ml-56" : "ml-24"}`}>
        <div className="flex flex-col lg:flex-row gap-10 justify-center">

          {/* STATS */}
          <div className="flex flex-col gap-4">
            <div className="bg-gray-800 p-3 rounded flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <img src={selected.image} className="w-12 h-12 rounded-full border-2 border-cyan-400" />
                <div className="flex-1 text-xs">
                  <div className="font-bold">{selected.name}</div>
                  <div className="text-gray-400">#{selected.number} - {selected.position}</div>
                </div>
                <button className="bg-cyan-600 hover:bg-sky-400 px-3 py-1 rounded text-xs">
                  FULL MATCH
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400">POWER</span>
                <div className="flex-1 bg-gray-700 h-2 rounded">
                  <div className="bg-sky-600 h-2 rounded transition-all duration-700" style={{ width: "70%" }} />
                </div>
                <span className="text-[10px]">70%</span>
              </div>
            </div>

            <StatBlock
              title="Speed (km/h)"
              data={history?.map(h=>h.speed)}
              labels={labels}
              color="#3b82f6"
              full={speedFull}
              last={speed5}
            />

            <StatBlock
              title="Acceleration"
              data={history?.map(h=>h.acceleration)}
              labels={labels}
              color="#22c55e"
              full={accFull}
              last={acc5}
            />

            <StatBlock
              title="Heart Rate"
              data={history?.map(h=>h.heartRate)}
              labels={labels}
              color="#ef4444"
              full={hrFull}
              last={hr5}
            />
          </div>

          {/* HEATMAP */}
          <div className="mt-20">
            <PlayerHeatmap history={history} />
          </div>

        </div>
      </div>
    </div>
  );
}
