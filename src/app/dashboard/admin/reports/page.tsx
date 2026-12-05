import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { Analytics } from "@/components/dashboard/Analytics"

export const metadata: Metadata = {
  title: "Admin Reports - PujaQuick",
  description: "Platform analytics and reports.",
}

export default function AdminReportsPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <Analytics />
      </DashboardLayout>
    </DashboardGate>
  )
}
