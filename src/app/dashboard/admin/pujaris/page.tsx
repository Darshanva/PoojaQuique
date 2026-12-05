import type { Metadata } from "next"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { AdminSidebar } from "@/components/dashboard/AdminSidebar"
import { AdminPujaris } from "@/components/dashboard/AdminPujaris"

export const metadata: Metadata = {
  title: "Admin Pujaris - PujaQuick",
  description: "Manage verified pujaris.",
}

export default function AdminPujarisPage() {
  return (
    <DashboardGate allowedRoles={["admin"]}>
      <DashboardLayout sidebar={<AdminSidebar />}>
        <AdminPujaris />
      </DashboardLayout>
    </DashboardGate>
  )
}
