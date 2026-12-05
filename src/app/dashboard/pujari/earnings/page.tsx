import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Earnings } from "@/components/dashboard/Earnings"

export const metadata: Metadata = {
  title: "Pujari Earnings - PujaQuick",
  description: "Track your pujari earnings and payouts.",
}

export default function PujariEarningsPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Earnings />
      </DashboardLayout>
    </DashboardGate>
  )
}
