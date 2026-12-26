import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { PujariServicesReputation } from "@/components/dashboard/PujariServicesReputation"

export const metadata: Metadata = {
  title: "Services & Reputation - PujaQuick",
  description: "Manage services, customer reviews and trust indicators.",
}

export default function PujariServicesReputationPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <PujariServicesReputation />
      </DashboardLayout>
    </DashboardGate>
  )
}
