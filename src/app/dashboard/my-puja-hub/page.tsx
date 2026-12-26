import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { CustomerMyPujaHub } from "@/components/dashboard/CustomerMyPujaHub"

export const metadata: Metadata = {
  title: "My Puja Hub - PujaQuick",
  description: "Manage bookings, wallet and saved ceremonies in one place.",
}

export default function CustomerMyPujaHubPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <CustomerMyPujaHub />
      </DashboardLayout>
    </DashboardGate>
  )
}
