import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { SupportPanel } from "@/components/dashboard/Support"

export default function SupportPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <SupportPanel />
      </DashboardLayout>
    </DashboardGate>
  )
}
