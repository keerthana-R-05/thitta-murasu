import { useAuth } from "../context/AuthContext";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Topbar({ title, subtitle }) {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-white/5 bg-ink-900/80 backdrop-blur sticky top-0 z-10">
      <div>
        <h1 className="font-display text-xl md:text-2xl font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-white/40 font-body mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <div className="text-sm text-white font-body leading-tight">{session?.name}</div>
          <div className="text-[11px] text-verdigris-300 leading-tight">{session?.role}</div>
        </div>
        <div className="w-9 h-9 rounded-full bg-verdigris-500/20 border border-verdigris-400/40 flex items-center justify-center font-display text-sm text-verdigris-300">
          {session?.name?.[0] ?? "?"}
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="text-white/40 hover:text-kumkum-400 transition-colors focus-ring rounded p-1.5"
          title="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
