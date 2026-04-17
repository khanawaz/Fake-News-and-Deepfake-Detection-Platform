import { cn } from "@/utils/cn";

export function Input({ className, ...props }) {
  return <input className={cn("w-full rounded-3xl border border-[var(--border)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--primary)]", className)} {...props} />;
}
