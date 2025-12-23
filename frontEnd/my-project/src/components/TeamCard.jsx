export default function TeamCard({ player, latest }) {
  return (
    <div className="bg-gray-800 rounded-2xl p-4 shadow-lg hover:scale-105 transition-transform">
      <div className="flex items-center gap-4">
        <img
          src={player.image}
          alt={player.name}
          className="w-14 h-14 rounded-full border-2 border-cyan-400 object-cover"
        />

        <div className="flex-1">
          <h3 className="text-white font-semibold text-lg">
            {player.name}
          </h3>
          <p className="text-sm text-gray-400">
            {player.position}
          </p>
        </div>

        <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
      </div>

      <div className="mt-4 flex justify-between text-sm">
        <div>
          <p className="text-gray-400">Speed</p>
          <p className="text-white font-bold">
            {latest?.speed ?? "--"} km/h
          </p>
        </div>

        <div>
          <p className="text-gray-400">Heart</p>
          <p className="text-white font-bold">
            {latest?.heartRate ?? "--"}
          </p>
        </div>
      </div>
    </div>
  );
}
