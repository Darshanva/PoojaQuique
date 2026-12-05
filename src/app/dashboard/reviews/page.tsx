import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Reviews } from "@/components/dashboard/Reviews"

export const metadata: Metadata = {
  title: "Reviews - PujaQuick",
  description: "Your reviews and ratings for pujaris.",
}

export default function ReviewsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Reviews />
      </DashboardLayout>
    </DashboardGate>
  )
}
