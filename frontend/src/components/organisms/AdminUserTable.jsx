"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { Button } from "@/components/atoms/Button";
import { adminService } from "@/services/admin.service";
import { formatDate } from "@/utils/formatDate";

export function AdminUserTable({ users }) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({ mutationFn: adminService.deleteUser, onSuccess: () => { toast.success("User deleted"); queryClient.invalidateQueries({ queryKey: ["admin-users"] }); }, onError: (error) => toast.error(error.message || "Delete failed") });

  return <div className="glass rounded-[2rem] p-6"><h2 className="display-font text-2xl font-semibold">Registered users</h2><div className="mt-6 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="text-[var(--muted)]"><tr><th className="pb-3">Name</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Created</th><th className="pb-3">Action</th></tr></thead><tbody>{users.map((user) => <tr key={user.id} className="border-t border-[var(--border)]"><td className="py-4">{user.name}</td><td className="py-4">{user.email}</td><td className="py-4">{user.role}</td><td className="py-4">{formatDate(user.createdAt)}</td><td className="py-4">{user.role === "ADMIN" ? "Protected" : <Button variant="danger" onClick={() => deleteMutation.mutate(user.id)}>Delete</Button>}</td></tr>)}</tbody></table></div></div>;
}
