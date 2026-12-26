import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { PujariBookingsEarnings } from "@/components/dashboard/PujariBookingsEarnings"

export const metadata: Metadata = {
  title: "Bookings & Earnings - PujaQuick",
  description: "Manage booking requests, earnings and payouts in one place.",
}

export default function PujariBookingsEarningsPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <PujariBookingsEarnings />
      </DashboardLayout>
    </DashboardGate>
  )
}
