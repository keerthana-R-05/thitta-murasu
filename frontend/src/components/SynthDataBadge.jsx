export default function SynthDataBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-marigold-400 bg-marigold-500/10 border border-marigold-500/20 rounded-full px-2.5 py-1 ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-marigold-500" />
      Sample dataset - not live government records
    </span>
  );
}
