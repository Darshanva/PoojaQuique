import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminUsers } from "@/components/dashboard/AdminUsers"

export const metadata: Metadata = {
  title: "Admin Users - PujaQuick",
  description: "Manage platform users.",
}

export default function AdminUsersPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminUsers />
      </DashboardLayout>
    </DashboardGate>
  )
}
