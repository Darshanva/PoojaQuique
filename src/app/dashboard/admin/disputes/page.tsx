import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { Disputes } from "@/components/dashboard/Disputes"

export const metadata: Metadata = {
  title: "Admin Disputes - PujaQuick",
  description: "Manage booking disputes.",
}

export default function AdminDisputesPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <Disputes />
      </DashboardLayout>
    </DashboardGate>
  )
}
