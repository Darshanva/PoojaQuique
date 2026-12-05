import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { Fraud } from "@/components/dashboard/Fraud"

export const metadata: Metadata = {
  title: "Admin Fraud - PujaQuick",
  description: "Fraud monitoring.",
}

export default function AdminFraudPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <Fraud />
      </DashboardLayout>
    </DashboardGate>
  )
}
