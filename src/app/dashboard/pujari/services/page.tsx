import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { PujariServices } from "@/components/dashboard/PujariServices"

export const metadata: Metadata = {
  title: "Pujari Services - PujaQuick",
  description: "Manage your offered puja services and pricing.",
}

export default function PujariServicesPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <PujariServices />
      </DashboardLayout>
    </DashboardGate>
  )
}
