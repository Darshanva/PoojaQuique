import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Calendar } from "@/components/dashboard/Calendar"

export const metadata: Metadata = {
  title: "Pujari Calendar - PujaQuick",
  description: "Your pujari booking calendar.",
}

export default function PujariCalendarPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Calendar />
      </DashboardLayout>
    </DashboardGate>
  )
}
