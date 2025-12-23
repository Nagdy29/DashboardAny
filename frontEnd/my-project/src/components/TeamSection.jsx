export default function TeamSection({ team, onSelect, selectedId }) {
  return (
    <div className="mt-4 flex justify-center gap-3 flex-wrap">
      {team.map(player => {
        const isSelected = player.id === selectedId;
        return (
          <div
            key={player.id}
            onClick={() => onSelect(player)}
            className={`cursor-pointer p-2 rounded-lg flex flex-col items-center border-2 transition
              ${isSelected ? "border-cyan-400 bg-gray-700" : "border-transparent hover:bg-gray-800"}`}
          >
            <img src={player.image} className="w-12 h-12 rounded-full mb-1 border-2 border-gray-400" />
            <span className="text-xs font-bold">{player.name}</span>
            <span className="text-[10px] text-gray-300">#{player.number}</span>
            <span className="text-[10px] text-gray-400">{player.position}</span>
          </div>
        );
      })}
    </div>
  );
}
