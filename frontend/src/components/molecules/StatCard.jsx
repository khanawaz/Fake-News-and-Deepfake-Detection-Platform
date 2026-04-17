export function StatCard({ label, value }) {
  return <div className="glass rounded-[1.75rem] p-5"><p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">{label}</p><p className="display-font mt-4 text-4xl font-semibold">{value}</p></div>;
}
