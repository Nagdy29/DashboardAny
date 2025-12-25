import { Users } from "lucide-react";

export default function SidebarTeam({
  team,
  selectedId,
  onSelect,
  open,
  setOpen,
}) {
  return (
    <div
      className={`
        fixed inset-y-0 left-0
        bg-gray-950 border-r border-gray-800
        transition-all duration-300 z-40
          
        ${open ? "w-64" : "w-16"}
      `}
    >
      {/* زر الفتح جوه السايدبار */}
      <button
        onClick={() => setOpen(!open)}
        className="
          absolute top-4 right-2
          bg-gray-900 p-2 rounded-lg
          hover:bg-gray-800 transition
        "
      >
        <Users className="text-cyan-400" size={22} />
      </button>

      {/* Players */}
      <div className="mt-16 h-full overflow-y-auto px-2 pb-6">
        <div className="flex flex-col gap-3">
          {team.map((player) => {
            const active = player.id === selectedId;

            return (
              <div
                key={player.id}
                onClick={() => onSelect(player)}
                className={`
                  flex items-center gap-3 cursor-pointer
                  p-2 rounded-xl transition
                  hover:bg-gray-800
          
                  ${active ? "bg-gray-800 border border-cyan-400" : ""}
                `}
              >
                <img
                  src={player.image}
                  className="w-10 h-10 rounded-full border border-gray-600"
                />

                {open && (
                  <div className="text-xs">
                    <div className="font-bold">{player.name}</div>
                    <div className="text-gray-400">
                      #{player.number} · {player.position}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
