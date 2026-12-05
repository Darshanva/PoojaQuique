import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { LoyaltyPoints } from "@/components/dashboard/Loyalty"

export const metadata: Metadata = {
  title: "Loyalty - PujaQuick",
  description: "Your PujaQuick loyalty points and tiers.",
}

export default function LoyaltyPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <LoyaltyPoints />
      </DashboardLayout>
    </DashboardGate>
  )
}
