import StatBlock from "./StatBlock";

export default function PlayerCard({ player, history }) {
  const latest = history[history.length - 1] || {};
  const staminaAlert = latest.stamina?.current < 30;

  return (
    <div
      className={`rounded-3xl p-6 shadow-2xl text-white transition md:w-1/3 w-full
        ${staminaAlert  
          ? "bg-gradient-to-br from-red-900 to-red-700"
          : "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700"}`}
    >
      <div className="flex items-center gap-4 mb-6">
        <img
          src={player.image}
          className="w-16 h-16 rounded-full border-2 border-cyan-400"
        />
        <div>
          <h2 className="text-xl font-bold">{player.name}</h2>
          <p className="text-gray-300 text-sm">
            #{player.number} • {player.position}
          </p>
          {staminaAlert && <p className="text-red-300 text-xs mt-1">⚠ Low stamina</p>}
        </div>
      </div>

      <div className="space-y-1">
        <StatBlock
          label="Speed"
          unit="km/h"
          dataKey="speed"
          history={history}
          color="#22c55e"
          maxValue={35}
          threshold={30}
        />

        <StatBlock
          label="Stamina"
          unit="%"
          dataKey="stamina"
          history={history}
          color="#38bdf8"
          maxValue={100}
          threshold={30}
          reverse
        />

        <StatBlock
          label="Heart Rate"
          unit="bpm"
          dataKey="heartRate"
          history={history}
          color="#f87171"
          maxValue={160}
          threshold={150}
        />
      </div>
    </div>
  );
}
