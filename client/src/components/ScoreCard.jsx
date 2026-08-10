export default function ScoreCard({ label, value }) {
  const pct = Math.max(0, Math.min(10, value)) * 10;
  return (
    <div className="card p-5">
      <p className="label-eyebrow mb-2">{label}</p>
      <div className="flex items-end justify-between mb-3">
        <span className="font-display text-3xl text-mist-100">{value.toFixed(1)}</span>
        <span className="font-mono text-xs text-mist-400">/ 10</span>
      </div>
      <div className="h-1.5 rounded-full bg-ink-700 overflow-hidden">
        <div className="h-full bg-voice rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
