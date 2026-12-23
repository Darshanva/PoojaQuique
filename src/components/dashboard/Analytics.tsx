"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { RefreshCcw } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"

export function Analytics() {
  const bookings = useBookingsStore((s) => s.bookings)
  const [totalUsers, setTotalUsers] = React.useState(0)
  const [totalPujaris, setTotalPujaris] = React.useState(0)
  const [verifiedPujaris, setVerifiedPujaris] = React.useState(0)
  const [revenue, setRevenue] = React.useState(0)
  const [loading, setLoading] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const [uRes, pRes, payRes] = await Promise.all([
        fetch("/api/admin/users", { credentials: "include", cache: "no-store" }).catch(() => null),
        fetch("/api/admin/pujaris", { credentials: "include", cache: "no-store" }).catch(() => null),
        fetch("/api/admin/payments", { credentials: "include", cache: "no-store" }).catch(() => null),
      ])
      if (uRes?.ok) { const d = await uRes.json().catch(() => null) as { users?: unknown[] } | null; if (Array.isArray(d?.users)) setTotalUsers(d.users.length) }
      if (pRes?.ok) { const d = await pRes.json().catch(() => null) as { pujaris?: Array<{ isVerified?: boolean }> } | null; if (Array.isArray(d?.pujaris)) { setTotalPujaris(d.pujaris.length); setVerifiedPujaris(d.pujaris.filter((p) => p.isVerified).length) } }
      if (payRes?.ok) { const d = await payRes.json().catch(() => null) as { payments?: Array<{ status?: string; amount?: number }> } | null; if (Array.isArray(d?.payments)) setRevenue(d.payments.filter((p) => p.status === "success").reduce((s, p) => s + Number(p.amount || 0), 0)) }
    } finally { setLoading(false) }
  }, [])

  React.useEffect(() => { queueMicrotask(() => { void load() }) }, [load])

  const monthly = React.useMemo(() => {
    const buckets = new Map<string, { booked: number; revenue: number }>()
    for (const b of bookings) {
      const d = new Date(b.createdAt)
      if (Number.isNaN(d.getTime())) continue
      const key = d.toISOString().slice(0, 7)
      const cur = buckets.get(key) || { booked: 0, revenue: 0 }
      cur.booked++; cur.revenue += Number(b.amount || 0)
      buckets.set(key, cur)
    }
    return [...buckets.entries()].sort().slice(-12).map(([name, v]) => ({ name, ...v }))
  }, [bookings])

  const maxBooked = Math.max(...monthly.map((m) => m.booked), 1)
  const thisMonthKey = new Date().toISOString().slice(0, 7)
  const revenueThisMonth = monthly.find((m) => m.name === thisMonthKey)?.revenue ?? 0

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-heading text-xl font-bold">Analytics Dashboard</h3>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCcw className="size-4 ml-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass p-3 sm:p-4 rounded-xl min-w-0">
            <div className="text-[22px] sm:text-3xl font-bold break-all text-primary">{totalUsers.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Total Users</p>
          </div>
          <div className="glass p-3 sm:p-4 rounded-xl min-w-0">
            <div className="text-[22px] sm:text-3xl font-bold break-all text-success">₹{revenueThisMonth.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Bookings Revenue This Month</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass p-3 sm:p-4 rounded-xl min-w-0">
            <div className="text-[22px] sm:text-3xl font-bold break-all text-primary">{bookings.length.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Total Bookings</p>
          </div>
          <div className="glass p-3 sm:p-4 rounded-xl min-w-0">
            <div className="text-[22px] sm:text-3xl font-bold break-all text-secondary">{verifiedPujaris}</div>
            <p className="text-xs text-muted-foreground mt-1">Verified Pujaris (of {totalPujaris})</p>
          </div>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Monthly Bookings Trend</h4>
          {monthly.length === 0 ? (
            <p className="text-sm text-muted-foreground">No bookings yet. Monthly trends will appear here once bookings are created.</p>
          ) : (
            <div className="overflow-x-auto">
              <div className="flex h-48 min-w-[520px] items-end gap-2 border-b border-line pb-2 sm:min-w-0">
                {monthly.map((m) => (
                  <div key={m.name} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                    <div className="w-full bg-gradient-to-t from-primary to-secondary rounded-t-lg" style={{ height: `${Math.max(4, Math.round((m.booked / maxBooked) * 100))}%` }} title={`${m.name}: ${m.booked} bookings, ₹${m.revenue.toLocaleString("en-IN")}`} />
                    <span className="text-[10px] text-muted-foreground">{m.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-3">Total paid revenue (all time): ₹{revenue.toLocaleString("en-IN")}</p>
        </div>
      </div>
    </motion.div>
  )
}
