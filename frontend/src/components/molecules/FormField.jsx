export function FormField({ label, error, children }) {
  return <label className="block space-y-2"><span className="text-sm font-medium text-[var(--secondary)]">{label}</span>{children}{error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}</label>;
}
