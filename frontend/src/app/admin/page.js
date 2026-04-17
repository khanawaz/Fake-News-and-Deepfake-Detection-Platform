"use client";

import { useQuery } from "@tanstack/react-query";

import { StatCard } from "@/components/molecules/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { adminService } from "@/services/admin.service";

export default function AdminPage() {
  const { hydrated, isAuthorized } = useAuth({ adminOnly: true });
  const queryEnabled = hydrated && isAuthorized;
  const usersQuery = useQuery({ queryKey: ["admin-users"], queryFn: adminService.listUsers, enabled: queryEnabled });
  const detectionsQuery = useQuery({ queryKey: ["admin-detections"], queryFn: adminService.listDetections, enabled: queryEnabled });
  const stats = [
    { label: "Users", value: usersQuery.data?.length || 0 },
    { label: "Detections", value: detectionsQuery.data?.length || 0 },
    { label: "Fake results", value: detectionsQuery.data?.filter((item) => item.result === "FAKE").length || 0 },
  ];

  if (!queryEnabled) {
    return null;
  }

  return <div className="space-y-8"><div><p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Admin</p><h1 className="display-font mt-3 text-4xl font-semibold">Operations overview</h1></div><div className="grid gap-4 md:grid-cols-3">{stats.map((metric) => <StatCard key={metric.label} label={metric.label} value={metric.value} />)}</div></div>;
}
