"use client"

import { HashScroll, HubSection } from "@/components/dashboard/HubPrimitives"
import { SupportPanel } from "@/components/dashboard/Support"
import { Settings } from "@/components/dashboard/Settings"

export function CustomerHelpSettings() {
  return (
    <div className="space-y-5">
      <HashScroll />

      <HubSection
        id="support"
        title="Support"
        subtitle="Create tickets, track status and view ticket history"
      >
        <SupportPanel embedded />
      </HubSection>

      <HubSection
        id="settings"
        title="Settings"
        subtitle="Account preferences, notifications and appearance"
      >
        <Settings embedded />
      </HubSection>
    </div>
  )
}
