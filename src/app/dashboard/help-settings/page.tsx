import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { CustomerHelpSettings } from "@/components/dashboard/CustomerHelpSettings"

export const metadata: Metadata = {
  title: "Help & Settings - PujaQuick",
  description: "Support tickets and account preferences.",
}

export default function CustomerHelpSettingsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <CustomerHelpSettings />
      </DashboardLayout>
    </DashboardGate>
  )
}
