import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { CustomerDashboard } from "@/components/dashboard/CustomerDashboard"

export const metadata = {
  title: "Customer Dashboard - PujaQuick",
  description: "Your personal dashboard to manage bookings, wallet, wishlist, and family profiles.",
}

export default function CustomerDashboardPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <Suspense fallback={<div className="min-h-screen bg-[#f6f7fb]" />}>
        <CustomerDashboard />
      </Suspense>
    </DashboardGate>
  )
}
