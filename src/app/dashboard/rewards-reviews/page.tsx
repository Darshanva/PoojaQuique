import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { CustomerRewardsReviews } from "@/components/dashboard/CustomerRewardsReviews"

export const metadata: Metadata = {
  title: "Rewards & Reviews - PujaQuick",
  description: "Loyalty points, rewards and ceremony reviews.",
}

export default function CustomerRewardsReviewsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <CustomerRewardsReviews />
      </DashboardLayout>
    </DashboardGate>
  )
}
