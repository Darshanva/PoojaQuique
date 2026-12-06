import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { ReferralsPanel } from "@/components/dashboard/Referrals"

export default function ReferralsPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <ReferralsPanel />
      </DashboardLayout>
    </DashboardGate>
  )
}
