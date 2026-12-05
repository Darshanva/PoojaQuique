import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminDashboard } from "@/components/dashboard/AdminDashboard"

export const metadata: Metadata = {
  title: "Admin Dashboard - PujaQuick",
  description: "Platform overview: users, pujaris, revenue, disputes, fraud, and content.",
}

export default function AdminDashboardPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminDashboard />
      </DashboardLayout>
    </DashboardGate>
  )
}
