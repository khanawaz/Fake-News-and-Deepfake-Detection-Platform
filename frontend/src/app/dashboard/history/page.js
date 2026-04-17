"use client";

import { useQuery } from "@tanstack/react-query";

import { DetectionTable } from "@/components/organisms/DetectionTable";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/auth.service";

export default function HistoryPage() {
  const { hydrated, isAuthorized } = useAuth();
  const queryEnabled = hydrated && isAuthorized;
  const historyQuery = useQuery({ queryKey: ["history"], queryFn: authService.history, enabled: queryEnabled });

  if (!queryEnabled) {
    return null;
  }

  return <DetectionTable rows={historyQuery.data || []} title="Detection history" showFilters />;
}
