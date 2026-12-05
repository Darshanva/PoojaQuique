import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Requests } from "@/components/dashboard/Requests"

export const metadata: Metadata = {
  title: "Booking Requests - PujaQuick",
  description: "Review and respond to puja booking requests.",
}

export default function PujariRequestsPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Requests />
      </DashboardLayout>
    </DashboardGate>
  )
}
