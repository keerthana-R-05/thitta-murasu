export default function KPICard({ label, value, sub, icon: Icon, accent = "verdigris" }) {
  const accentMap = {
    verdigris: "text-verdigris-300 bg-verdigris-500/10",
    marigold: "text-marigold-400 bg-marigold-500/10",
    kumkum: "text-kumkum-400 bg-kumkum-500/10",
    sage: "text-sage-500 bg-sage-500/10",
  };

  return (
    <div className="bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs uppercase tracking-wide text-white/45 font-body">{label}</span>
        {Icon && (
          <span className={`rounded-lg p-1.5 ${accentMap[accent]}`}>
            <Icon size={16} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="font-display text-2xl md:text-[28px] font-semibold text-white leading-none">
        {value}
      </div>
      {sub && <div className="text-xs text-white/40 font-body">{sub}</div>}
    </div>
  );
}
