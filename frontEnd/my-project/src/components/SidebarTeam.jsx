import { Users } from "lucide-react";

export default function SidebarTeam({ team, selectedId, onSelect, open, setOpen }) {
  return (
    <>
      {/* زر فتح / قفل */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 bg-gray-800 p-2 rounded-lg hover:bg-gray-700 transition"
      >
        <Users className="text-cyan-400" size={22} />
      </button>

      {/* Sidebar */}
      <div
        className={`
          fixed top-0 left-0 h-full bg-gray-950 border-r border-gray-800
          transition-all duration-300 z-40
          ${open ? "w-64" : "w-16"}
        `}
      >
        <div className="mt-16 flex flex-col gap-3 px-2">
          {team.map(player => {
            const active = player.id === selectedId;

            return (
              <div
                key={player.id}
                onClick={() => onSelect(player)}
                className={`
                  flex items-center gap-3 cursor-pointer
                  p-2 rounded-xl transition-all duration-300
                  hover:scale-105 hover:bg-gray-800
                  ${active ? "bg-gray-800 border border-cyan-400" : ""}
                `}
              >
                <img
                  src={player.image}
                  className="w-10 h-10 rounded-full border border-gray-600"
                />

                {/* يظهر فقط لما السايدبار مفتوح */}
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
    </>
  );
}
