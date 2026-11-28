import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { Profile } from "@/components/dashboard/Profile"
import { Bookings } from "@/components/dashboard/Bookings"
import { Settings } from "@/components/dashboard/Settings"
import { Wallet } from "@/components/dashboard/Wallet"
import { Wishlist } from "@/components/dashboard/Wishlist"

export const metadata = {
  title: "Customer Dashboard - PujaQuick",
  description: "Your personal dashboard to manage bookings, profile, wallet, and settings.",
}

export default function CustomerDashboardPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <div className="min-h-screen bg-background text-foreground">
        <Suspense fallback={<div className="h-64" />}>
          <DashboardLayout>
            <Profile />
            <Bookings />
            <Wallet />
            <Wishlist />
            <Settings />
          </DashboardLayout>
        </Suspense>
      </div>
    </DashboardGate>
  )
}