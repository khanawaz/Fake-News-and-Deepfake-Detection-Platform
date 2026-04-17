"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/atoms/Button";
import { useAuthStore } from "@/store/authStore";

export function Navbar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);

  return <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 md:px-10"><Link href="/" className="display-font text-2xl font-semibold">Sentinel AI</Link><nav className="hidden items-center gap-6 text-sm text-[var(--muted)] md:flex"><Link href="/dashboard/fake-news">Fake News</Link><Link href="/dashboard/deepfake">Deepfake</Link><Link href="/dashboard/history">History</Link></nav><div className="flex items-center gap-3">{hydrated && user ? <Button asChild variant={pathname.startsWith("/dashboard") ? "secondary" : "primary"}><Link href={user.role === "ADMIN" ? "/admin" : "/dashboard"}>Open App</Link></Button> : hydrated ? <><Button asChild variant="ghost"><Link href="/login">Login</Link></Button><Button asChild><Link href="/signup">Create Account</Link></Button></> : <div className="h-11 w-32 rounded-full bg-white/40" />}</div></header>;
}
