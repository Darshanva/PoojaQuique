import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { Profile } from "@/components/dashboard/Profile"
import { Requests } from "@/components/dashboard/Requests"
import { Calendar } from "@/components/dashboard/Calendar"
import { Earnings } from "@/components/dashboard/Earnings"
import { Reviews } from "@/components/dashboard/Reviews"

export const metadata = {
  title: "Pujari Dashboard - PujaQuick",
  description: "Your dashboard to manage bookings, requests, earnings, and reviews.",
}

export default function PujariDashboardPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <div className="min-h-screen bg-background text-foreground">
        <Suspense fallback={<div className="h-64" />}>
          <DashboardLayout>
            <Profile />
            <Requests />
            <Calendar />
            <Earnings />
            <Reviews />
          </DashboardLayout>
        </Suspense>
      </div>
    </DashboardGate>
  )
}