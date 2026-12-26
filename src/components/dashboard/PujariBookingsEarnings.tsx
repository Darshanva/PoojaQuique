"use client"

import * as React from "react"
import { Banknote, CalendarCheck2, Clock3, Wallet as WalletIcon } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"
import { HashScroll, HubKpi, HubSection } from "@/components/dashboard/HubPrimitives"
import { Requests } from "@/components/dashboard/Requests"
import { Earnings } from "@/components/dashboard/Earnings"
import { Payouts } from "@/components/dashboard/Payouts"

export function PujariBookingsEarnings() {
  const bookings = useBookingsStore((s) => s.bookings)
  const [available, setAvailable] = React.useState<number | null>(null)

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/payouts", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d: { success?: boolean; available?: number }) => {
        if (!cancelled && d?.success) setAvailable(Number(d.available || 0))
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [bookings])

  const pending = bookings.filter((b) => b.status === "pending").length
  const accepted = bookings.filter((b) => b.status === "accepted").length
  const monthlyEarnings = bookings
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + Number(b.amount || 0), 0)

  return (
    <div className="space-y-5">
      <HashScroll />

      {/* Compact financial summary — real bookings + payout balance */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <HubKpi
          label="Pending Requests"
          value={String(pending)}
          hint="Awaiting your response"
          tone="warning"
          icon={<Clock3 className="size-4" />}
        />
        <HubKpi
          label="Accepted Bookings"
          value={String(accepted)}
          hint="Confirmed ceremonies"
          tone="primary"
          icon={<CalendarCheck2 className="size-4" />}
        />
        <HubKpi
          label="Monthly Earnings"
          value={`₹${monthlyEarnings.toLocaleString("en-IN")}`}
          hint="Completed ceremonies"
          tone="success"
          icon={<WalletIcon className="size-4" />}
        />
        <HubKpi
          label="Available Payout Balance"
          value={available === null ? "…" : `₹${available.toLocaleString("en-IN")}`}
          hint="Ready to withdraw"
          tone="premium"
          icon={<Banknote className="size-4" />}
        />
      </div>

      <HubSection
        id="booking-requests"
        title="Booking Requests"
        subtitle="Review, accept or reject incoming ceremony requests"
      >
        <Requests embedded />
      </HubSection>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <HubSection
          id="earnings"
          title="Earnings"
          subtitle="Revenue analytics and completed booking history"
        >
          <Earnings embedded />
        </HubSection>

        <HubSection
          id="payouts"
          title="Payouts"
          subtitle="Available balance, payout requests and history"
        >
          <Payouts embedded />
        </HubSection>
      </div>
    </div>
  )
}
