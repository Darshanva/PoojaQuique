import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Profile } from "@/components/dashboard/Profile"

export const metadata: Metadata = {
  title: "Pujari Profile - PujaQuick",
  description: "Manage your pujari profile and verification.",
}

export default function PujariProfilePage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Profile />
      </DashboardLayout>
    </DashboardGate>
  )
}
