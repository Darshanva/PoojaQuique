import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminPayments } from "@/components/dashboard/AdminPayments"

export const metadata: Metadata = {
  title: "Admin Payments - PujaQuick",
  description: "Monitor platform payments.",
}

export default function AdminPaymentsPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminPayments />
      </DashboardLayout>
    </DashboardGate>
  )
}
