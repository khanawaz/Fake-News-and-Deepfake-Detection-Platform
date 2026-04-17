export function ConfidenceMeter({ value = 0 }) {
  const percentage = Math.max(0, Math.min(100, Math.round(value * 100)));
  return <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-[conic-gradient(var(--primary)_0deg,var(--primary)_calc(var(--p)*1%),rgba(255,255,255,0.3)_0deg)] [--p:0]" style={{ "--p": percentage }}><div className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--card-strong)] text-center"><div><p className="text-2xl font-semibold">{percentage}%</p><p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">confidence</p></div></div></div>;
}
