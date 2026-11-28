import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { Users } from "@/components/dashboard/AdminUsers"
import { Pujaris } from "@/components/dashboard/AdminPujaris"
import { Bookings as AdminBookings } from "@/components/dashboard/AdminBookings"
import { Payments } from "@/components/dashboard/AdminPayments"
import { Content } from "@/components/dashboard/AdminContent"
import { Analytics } from "@/components/dashboard/Analytics"

export const metadata = {
  title: "Admin Dashboard - PujaQuick",
  description: "Admin dashboard for managing users, pujaris, bookings, payments, and analytics.",
}

export default function AdminDashboardPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <div className="min-h-screen bg-background text-foreground">
        <Suspense fallback={<div className="h-64" />}>
          <DashboardLayout>
            <Users />
            <Pujaris />
            <AdminBookings />
            <Payments />
            <Content />
            <Analytics />
          </DashboardLayout>
        </Suspense>
      </div>
    </DashboardGate>
  )
}
