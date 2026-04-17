import { cn } from "@/utils/cn";

export function Badge({ className, children, tone = "default" }) {
  const styles = { default: "bg-[var(--secondary)]/10 text-[var(--secondary)]", success: "bg-[var(--success)]/10 text-[var(--success)]", danger: "bg-[var(--danger)]/10 text-[var(--danger)]" };
  return <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", styles[tone], className)}>{children}</span>;
}
