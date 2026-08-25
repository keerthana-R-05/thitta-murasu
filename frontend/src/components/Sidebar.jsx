import { NavLink } from "react-router-dom";
import { LayoutDashboard, FilePlus2, SlidersHorizontal, GitCompareArrows, Map, MessageSquareText, FileBarChart2, Settings, Circle } from "lucide-react";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, phase: 1 },
  { to: "/schemes/new", label: "Scheme Builder", icon: FilePlus2, phase: 1 },
  { to: "/what-if", label: "What-if Analysis", icon: SlidersHorizontal, phase: 2 },
  { to: "/compare", label: "Policy Comparison", icon: GitCompareArrows, phase: 2 },
  { to: "/districts", label: "District Map", icon: Map, phase: 3 },
  { to: "/assistant", label: "AI Assistant", icon: MessageSquareText, phase: 3 },
  { to: "/reports", label: "Reports", icon: FileBarChart2, phase: 3 },
  { to: "/settings", label: "Settings", icon: Settings, phase: 3 },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-64 shrink-0 flex-col bg-ink-950 border-r border-white/5 h-screen sticky top-0">
      <div className="px-5 py-6 flex items-center gap-3 border-b border-white/5">
        <DrumMark />
        <div className="leading-tight">
          <div className="font-display text-[15px] font-semibold text-white tracking-tight">Thitta-Murasu</div>
          <div className="text-[10px] uppercase tracking-widest text-verdigris-300">AI Policy Platform</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const disabled = item.phase > 1;
          const Icon = item.icon;
          if (disabled) {
            return (
              <div
                key={item.to}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm text-white/25 cursor-not-allowed"
                title="Coming in a later phase"
              >
                <span className="flex items-center gap-3">
                  <Icon size={17} strokeWidth={1.8} />
                  {item.label}
                </span>
                <span className="text-[9px] uppercase tracking-wide bg-white/5 rounded px-1.5 py-0.5">
                  Phase {item.phase}
                </span>
              </div>
            );
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-body transition-colors focus-ring ${
                  isActive
                    ? "bg-verdigris-500/15 text-verdigris-300"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={17} strokeWidth={1.8} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 text-[11px] text-white/30 font-body flex items-center gap-2">
        <Circle size={8} className="text-marigold-500 fill-marigold-500" />
        Sample data mode
      </div>
    </aside>
  );
}

function DrumMark() {
  // A stylised murasu (announcement drum) mark - concentric rings on a
  // drumhead, echoed later in the Policy Health ripple gauge.
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
      <circle cx="17" cy="17" r="16" fill="#172037" stroke="#3FB3AB" strokeWidth="1.2" />
      <circle cx="17" cy="17" r="11" stroke="#3FB3AB" strokeWidth="1" opacity="0.55" />
      <circle cx="17" cy="17" r="6" stroke="#E8A33D" strokeWidth="1.4" />
      <circle cx="17" cy="17" r="1.6" fill="#E8A33D" />
    </svg>
  );
}
