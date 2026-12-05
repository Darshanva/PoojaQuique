import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Settings } from "@/components/dashboard/Settings"

export const metadata: Metadata = {
  title: "Settings - PujaQuick",
  description: "Manage your PujaQuick account settings.",
}

export default function SettingsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Settings />
      </DashboardLayout>
    </DashboardGate>
  )
}
