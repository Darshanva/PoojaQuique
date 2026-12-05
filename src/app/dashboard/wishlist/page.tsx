import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Wishlist } from "@/components/dashboard/Wishlist"

export const metadata: Metadata = {
  title: "Wishlist - PujaQuick",
  description: "Your saved puja services.",
}

export default function WishlistPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Wishlist />
      </DashboardLayout>
    </DashboardGate>
  )
}
