import { Navbar } from "@/components/organisms/Navbar";

export function AuthLayout({ eyebrow, title, description, children }) {
  return <div className="app-shell"><Navbar /><main className="mx-auto grid min-h-[calc(100vh-96px)] w-full max-w-6xl gap-10 px-6 pb-16 pt-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center md:px-10"><div className="space-y-6"><p className="text-sm uppercase tracking-[0.3em] text-[var(--secondary)]">{eyebrow}</p><h1 className="display-font text-5xl font-semibold leading-tight">{title}</h1><p className="max-w-xl text-lg leading-8 text-[var(--muted)]">{description}</p></div><div className="glass rounded-[2rem] p-8">{children}</div></main></div>;
}
