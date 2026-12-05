import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Wallet } from "@/components/dashboard/Wallet"

export const metadata: Metadata = {
  title: "Wallet - PujaQuick",
  description: "Manage your PujaQuick wallet balance and transactions.",
}

export default function WalletPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Wallet />
      </DashboardLayout>
    </DashboardGate>
  )
}
