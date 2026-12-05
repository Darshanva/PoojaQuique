import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminContent } from "@/components/dashboard/AdminContent"

export const metadata: Metadata = {
  title: "Admin Content - PujaQuick",
  description: "Manage platform content.",
}

export default function AdminContentPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminContent />
      </DashboardLayout>
    </DashboardGate>
  )
}
