import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { PujariDashboard } from "@/components/dashboard/PujariDashboard"

export const metadata: Metadata = {
  title: "Pujari Dashboard - PujaQuick",
  description: "Manage your pujari services, requests, calendar, earnings, and payouts.",
}

export default function PujariDashboardPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <PujariDashboard />
      </DashboardLayout>
    </DashboardGate>
  )
}
