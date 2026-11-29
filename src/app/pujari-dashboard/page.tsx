import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { PujariDashboard } from "@/components/dashboard/PujariDashboard"

export const metadata = {
  title: "Pujari Dashboard - PujaQuick",
  description: "Manage booking requests, calendar, earnings, services, and reviews.",
}

export default function PujariDashboardPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <Suspense fallback={<div className="min-h-screen bg-[#f6f7fb]" />}>
        <PujariDashboard />
      </Suspense>
    </DashboardGate>
  )
}
