import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { NotificationsPanel } from "@/components/dashboard/Notifications"

export const metadata: Metadata = {
  title: "Notifications - PujaQuick Admin",
  description: "Admin notifications and alerts.",
}

export default function AdminNotificationsPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <NotificationsPanel />
      </DashboardLayout>
    </DashboardGate>
  )
}
