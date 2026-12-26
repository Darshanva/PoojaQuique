"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useBookingsStore } from "@/lib/bookings-store"

export function Earnings({ embedded = false }: { embedded?: boolean } = {}) {
  const bookings = useBookingsStore((st) => st.bookings)
  const earnings = bookings.map((b) => ({
    id: b.id,
    date: b.date || b.createdAt.slice(0, 10),
    ceremony: b.ceremony,
    pujari: b.pujari,
    amount: Number(b.amount || 0),
    status: (b.status === "completed" ? "completed" : "pending") as "completed" | "pending",
  }))
  const _totalEarnings = earnings.filter((e) => e.status === "completed").reduce((sum, e) => sum + e.amount, 0)
  const pendingEarnings = earnings.filter((e) => e.status === "pending").reduce((sum, e) => sum + e.amount, 0)
  const monthlyTotal = _totalEarnings
  const monthlyBreakdown = earnings.reduce<Array<{ ceremony: string; amount: number }>>((acc, entry) => {
    const existing = acc.find((item) => item.ceremony === entry.ceremony)
    if (existing) existing.amount += entry.amount; else acc.push({ ceremony: entry.ceremony, amount: entry.amount })
    return acc
  }, [])

  return (
    <div className="animate-in fade-in duration-300">
      <div className={cn("rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-soft", !embedded && "mb-8")}>
        <div className={cn("flex items-center justify-between", embedded ? "mb-3 justify-end" : "mb-6")}>
          {!embedded && <h3 className="font-heading text-xl font-bold">Earnings</h3>}
          <Button variant="outline" size="sm" onClick={() => { const blob = new Blob([["Ceremony,Amount,Date", ...earnings.map(e => `${e.ceremony},${e.amount},${e.date}`)].join("\n")], {type:"text/csv"}); const u = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=u; a.download="pujaquick-earnings.csv"; a.click(); URL.revokeObjectURL(u); toast.success("Earnings exported to CSV.") }}><Download className="size-4 mr-2" /> Export</Button>
        </div>

        <div className={cn("grid grid-cols-2 gap-4", embedded ? "mb-4" : "mb-8")}>
          <div className="glass p-3 sm:p-4 rounded-xl min-w-0">
            <div className="text-[22px] sm:text-3xl font-bold break-all text-success">₹{monthlyTotal.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Monthly Revenue</p>
          </div>
          <div className="glass p-3 sm:p-4 rounded-xl min-w-0">
            <div className="text-[22px] sm:text-3xl font-bold break-all text-warning">₹{pendingEarnings.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Pending</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-primary/10 text-primary">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Monthly Earnings</h4>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {monthlyBreakdown.map((item) => (
              <div key={item.ceremony} className="flex items-center justify-between gap-3">
                <p className="min-w-0 text-xs text-muted-foreground">{item.ceremony}</p>
                <p className="shrink-0 font-semibold tabular-nums text-foreground">₹{item.amount.toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}