"use client";

import { useQuery } from "@tanstack/react-query";

import { DetectionTable } from "@/components/organisms/DetectionTable";
import { useAuth } from "@/hooks/useAuth";
import { adminService } from "@/services/admin.service";

export default function AdminDetectionsPage() {
  const { hydrated, isAuthorized } = useAuth({ adminOnly: true });
  const queryEnabled = hydrated && isAuthorized;
  const detectionsQuery = useQuery({ queryKey: ["admin-detections"], queryFn: adminService.listDetections, enabled: queryEnabled });

  if (!queryEnabled) {
    return null;
  }

  return <DetectionTable rows={detectionsQuery.data || []} title="All detections" />;
}
