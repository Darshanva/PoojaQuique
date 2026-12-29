import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Profile } from "@/components/dashboard/Profile"

export const metadata: Metadata = {
  title: "Profile - PujaQuick",
  description: "Manage your PujaQuick devotee profile.",
}

export default function CustomerProfilePage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Profile />
      </DashboardLayout>
    </DashboardGate>
  )
}
