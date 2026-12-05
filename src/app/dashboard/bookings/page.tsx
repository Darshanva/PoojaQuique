import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Bookings } from "@/components/dashboard/Bookings"

export const metadata: Metadata = {
  title: "Bookings - PujaQuick",
  description: "Track and manage your puja bookings.",
}

export default function BookingsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Bookings />
      </DashboardLayout>
    </DashboardGate>
  )
}
