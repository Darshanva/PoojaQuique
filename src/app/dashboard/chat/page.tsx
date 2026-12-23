import type { Metadata } from "next"
import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { CustomerSidebar } from "@/components/dashboard/CustomerSidebar"
import { Chat } from "@/components/dashboard/Chat"

export const metadata: Metadata = {
  title: "Messages - PujaQuick",
  description: "Chat with your pujari.",
}

export default function ChatPage() {
  return (
    <DashboardGate allowedRoles={["devotee"]}>
      <DashboardLayout sidebar={<CustomerSidebar />}>
        <Suspense fallback={<div className="p-4 sm:p-6 text-sm text-muted-foreground">Loading messages...</div>}>
          <Chat />
        </Suspense>
      </DashboardLayout>
    </DashboardGate>
  )
}
