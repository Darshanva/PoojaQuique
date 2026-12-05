import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { FamilyProfiles } from "@/components/dashboard/Family"

export const metadata: Metadata = {
  title: "Family Profiles - PujaQuick",
  description: "Manage your family puja profiles.",
}

export default function FamilyProfilesPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <FamilyProfiles />
      </DashboardLayout>
    </DashboardGate>
  )
}
