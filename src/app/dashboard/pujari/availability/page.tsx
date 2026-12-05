import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Availability } from "@/components/dashboard/Availability"

export const metadata: Metadata = {
  title: "Availability - PujaQuick",
  description: "Control whether you are online and accepting bookings.",
}

export default function PujariAvailabilityPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Availability />
      </DashboardLayout>
    </DashboardGate>
  )
}
