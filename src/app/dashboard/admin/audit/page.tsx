import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminAuditLog } from "@/components/dashboard/AdminAuditLog"

export const metadata: Metadata = {
  title: "Admin Audit Log - PujaQuick",
  description: "Review sensitive admin actions.",
}

export default function AdminAuditPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminAuditLog />
      </DashboardLayout>
    </DashboardGate>
  )
}
