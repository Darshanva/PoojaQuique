import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { AdminDashboard } from "@/components/dashboard/AdminDashboard"

export const metadata = {
  title: "Admin Dashboard - PujaQuick",
  description: "Platform overview: users, pujaris, revenue, disputes, fraud, and content.",
}

export default function AdminDashboardPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <Suspense fallback={<div className="min-h-screen bg-[#f6f7fb]" />}>
        <AdminDashboard />
      </Suspense>
    </DashboardGate>
  )
}
