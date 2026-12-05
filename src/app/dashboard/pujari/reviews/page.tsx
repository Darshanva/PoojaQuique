import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Reviews } from "@/components/dashboard/Reviews"

export const metadata: Metadata = {
  title: "Pujari Reviews - PujaQuick",
  description: "Reviews received by your pujari services.",
}

export default function PujariReviewsPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Reviews />
      </DashboardLayout>
    </DashboardGate>
  )
}
