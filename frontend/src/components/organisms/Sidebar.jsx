"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, ImageUp, LayoutDashboard, LogOut, Newspaper, Shield, Users } from "lucide-react";

import { cn } from "@/utils/cn";
import { useAuthStore } from "@/store/authStore";

const userLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/fake-news", label: "Fake News", icon: Newspaper },
  { href: "/dashboard/deepfake", label: "Deepfake", icon: ImageUp },
  { href: "/dashboard/history", label: "History", icon: BarChart3 },
];

const adminLinks = [
  { href: "/admin", label: "Admin Home", icon: Shield },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/detections", label: "Detections", icon: Newspaper },
];

export function Sidebar({ admin = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const links = admin ? adminLinks : userLinks;

  function handleLogout() {
    clearAuth();
    router.push("/login");
  }

  return <aside className="glass flex h-fit flex-col gap-3 rounded-[2rem] p-4 lg:sticky lg:top-6"><p className="px-3 pb-2 pt-3 text-xs uppercase tracking-[0.3em] text-[var(--secondary)]">{admin ? "Admin" : "Workspace"}</p>{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition", pathname === href ? "bg-[var(--secondary)] text-white" : "text-[var(--foreground)] hover:bg-white/60")}><Icon className="h-4 w-4" />{label}</Link>)}<button onClick={handleLogout} className="mt-6 flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-[var(--danger)] hover:bg-white/60"><LogOut className="h-4 w-4" />Logout</button></aside>;
}
