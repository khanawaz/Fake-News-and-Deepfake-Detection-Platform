"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { DetectionTable } from "@/components/organisms/DetectionTable";
import { StatCard } from "@/components/molecules/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/auth.service";

export default function DashboardHomePage() {
  const { hydrated, isAuthorized } = useAuth();
  const queryEnabled = hydrated && isAuthorized;
  const profileQuery = useQuery({ queryKey: ["profile"], queryFn: authService.profile, enabled: queryEnabled });
  const historyQuery = useQuery({ queryKey: ["history"], queryFn: authService.history, enabled: queryEnabled });

  const metrics = useMemo(() => {
    const history = historyQuery.data || [];
    const fakeCount = history.filter((item) => item.result === "FAKE").length;
    const deepfakes = history.filter((item) => item.type === "DEEPFAKE").length;
    return [
      { label: "Total scans", value: history.length },
      { label: "Fake results", value: fakeCount },
      { label: "Deepfake uploads", value: deepfakes },
      { label: "Verified account", value: profileQuery.data?.isVerified ? "Yes" : "No" },
    ];
  }, [historyQuery.data, profileQuery.data]);

  if (!queryEnabled) {
    return null;
  }

  return <div className="space-y-8"><div><p className="text-sm uppercase tracking-[0.25em] text-[var(--secondary)]">Dashboard</p><h1 className="display-font mt-3 text-4xl font-semibold">Detection command center</h1></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <StatCard key={metric.label} label={metric.label} value={metric.value} />)}</div><DetectionTable rows={historyQuery.data || []} title="Recent activity" /></div>;
}
