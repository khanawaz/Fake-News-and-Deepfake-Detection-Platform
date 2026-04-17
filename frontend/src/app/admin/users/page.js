"use client";

import { useQuery } from "@tanstack/react-query";

import { AdminUserTable } from "@/components/organisms/AdminUserTable";
import { useAuth } from "@/hooks/useAuth";
import { adminService } from "@/services/admin.service";

export default function AdminUsersPage() {
  const { hydrated, isAuthorized } = useAuth({ adminOnly: true });
  const queryEnabled = hydrated && isAuthorized;
  const usersQuery = useQuery({ queryKey: ["admin-users"], queryFn: adminService.listUsers, enabled: queryEnabled });

  if (!queryEnabled) {
    return null;
  }

  return <AdminUserTable users={usersQuery.data || []} />;
}
