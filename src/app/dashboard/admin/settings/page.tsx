import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { Settings } from "@/components/dashboard/Settings"

export const metadata: Metadata = {
  title: "Admin Settings - PujaQuick",
  description: "Admin console settings.",
}

export default function AdminSettingsPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <Settings />
      </DashboardLayout>
    </DashboardGate>
  )
}
