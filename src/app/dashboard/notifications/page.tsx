import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { NotificationsPanel } from "@/components/dashboard/Notifications"

export const metadata: Metadata = {
  title: "Notifications - PujaQuick",
  description: "Your PujaQuick notifications.",
}

export default function NotificationsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <NotificationsPanel />
      </DashboardLayout>
    </DashboardGate>
  )
}
