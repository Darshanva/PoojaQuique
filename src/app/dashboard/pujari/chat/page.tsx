import type { Metadata } from "next"
import { Suspense } from "react"
import { DashboardGate } from "@/components/dashboard/DashboardGate"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { PujariSidebar } from "@/components/dashboard/PujariSidebar"
import { Chat } from "@/components/dashboard/Chat"

export const metadata: Metadata = {
  title: "Messages - PujaQuick",
  description: "Chat with devotees.",
}

export default function PujariChatPage() {
  return (
    <DashboardGate allowedRoles={["pujari"]}>
      <DashboardLayout sidebar={<PujariSidebar />}>
        <Suspense fallback={<div className="p-4 sm:p-6 text-sm text-muted-foreground">Loading messages...</div>}>
          <Chat />
        </Suspense>
      </DashboardLayout>
    </DashboardGate>
  )
}
