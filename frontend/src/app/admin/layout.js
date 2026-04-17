import { DashboardLayout } from "@/components/templates/DashboardLayout";

export default function AdminLayout({ children }) {
  return <DashboardLayout admin>{children}</DashboardLayout>;
}
