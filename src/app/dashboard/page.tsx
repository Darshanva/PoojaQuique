import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { CustomerDashboard } from "@/components/dashboard/CustomerDashboard"

export const metadata: Metadata = {
  title: "Dashboard - PujaQuick",
  description: "Your personal dashboard to manage bookings, wallet, wishlist, and family profiles.",
}

export default function DashboardPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <CustomerDashboard />
      </DashboardLayout>
    </DashboardGate>
  )
}
