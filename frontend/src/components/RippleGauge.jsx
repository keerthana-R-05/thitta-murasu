// Signature element: renders the Policy Health Score as rings rippling
// outward, echoing the murasu (announcement drum) the product is named for.
export default function RippleGauge({ score = 0, size = 168, label = "Policy Health" }) {
  const clamped = Math.max(0, Math.min(100, score));
  const color =
    clamped >= 70 ? "#3FB3AB" : clamped >= 40 ? "#F0B85C" : "#D96157";

  const rings = [1, 0.76, 0.52].map((scale, i) => {
    const radius = (size / 2 - 6) * scale;
    const circumference = 2 * Math.PI * radius;
    const activeFraction = i === 0 ? clamped / 100 : 1;
    const dash = circumference * activeFraction;
    return { radius, circumference, dash };
  });

  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {rings.map((r, i) => (
          <circle
            key={`bg-${i}`}
            cx={cx}
            cy={cy}
            r={r.radius}
            fill="none"
            stroke="#212C48"
            strokeWidth={i === 0 ? 8 : 2}
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={rings[0].radius}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${rings[0].dash} ${rings[0].circumference}`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono text-3xl font-semibold text-white/90">
          {Math.round(clamped)}
        </span>
        <span className="text-[10px] tracking-wide uppercase text-white/40 font-body mt-0.5">
          {label}
        </span>
      </div>
    </div>
  );
}
