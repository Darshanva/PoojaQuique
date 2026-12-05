import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminBookings } from "@/components/dashboard/AdminBookings"

export const metadata: Metadata = {
  title: "Admin Bookings - PujaQuick",
  description: "Moderate platform bookings.",
}

export default function AdminBookingsPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminBookings />
      </DashboardLayout>
    </DashboardGate>
  )
}
