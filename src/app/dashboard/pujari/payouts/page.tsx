import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Payouts } from "@/components/dashboard/Payouts"

export const metadata: Metadata = {
  title: "Pujari Payouts - PujaQuick",
  description: "Request and track pujari payouts.",
}

export default function PujariPayoutsPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Payouts />
      </DashboardLayout>
    </DashboardGate>
  )
}
