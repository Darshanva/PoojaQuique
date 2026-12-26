import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { PujariScheduleAvailability } from "@/components/dashboard/PujariScheduleAvailability"

export const metadata: Metadata = {
  title: "Schedule & Availability - PujaQuick",
  description: "Control availability, view your calendar and date-wise bookings.",
}

export default function PujariScheduleAvailabilityPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <PujariScheduleAvailability />
      </DashboardLayout>
    </DashboardGate>
  )
}
