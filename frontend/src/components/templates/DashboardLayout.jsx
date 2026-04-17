 "use client";

import { Sidebar } from "@/components/organisms/Sidebar";
import { useAuth } from "@/hooks/useAuth";

export function DashboardLayout({ children, admin = false }) {
  const { hydrated, isAuthorized } = useAuth({ adminOnly: admin });

  if (!hydrated || !isAuthorized) {
    return (
      <div className="mx-auto grid min-h-screen w-full max-w-7xl place-items-center px-6 py-6 md:px-10">
        <div className="glass rounded-[2rem] px-8 py-10 text-center">
          <p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Loading</p>
          <h1 className="display-font mt-3 text-3xl font-semibold">Restoring your workspace</h1>
        </div>
      </div>
    );
  }

  return <div className="mx-auto grid min-h-screen w-full max-w-7xl gap-6 px-6 py-6 lg:grid-cols-[280px_1fr] md:px-10"><Sidebar admin={admin} /><main className="glass rounded-[2rem] p-6 md:p-8">{children}</main></div>;
}
