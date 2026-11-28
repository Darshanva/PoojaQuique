import { Suspense } from "react"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { Profile } from "@/components/dashboard/Profile"
import { Bookings } from "@/components/dashboard/Bookings"
import { Settings } from "@/components/dashboard/Settings"

export const metadata = {
  title: "Dashboard - PujaQuick",
  description: "Your personal dashboard to manage bookings, profile, and settings.",
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Suspense fallback={<div className="h-64" />}>
        <DashboardLayout>
          <Profile />
          <Bookings />
          <Settings />
        </DashboardLayout>
      </Suspense>
    </div>
  )
}