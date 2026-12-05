"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { motion } from "framer-motion"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Earnings() {
  const [earnings] = React.useState<Array<{
    id: string
    date: string
    ceremony: string
    pujari: string
    amount: number
    status: "completed" | "pending"
  }>>([
    { id: "1", date: "2026-11-20", ceremony: "Ganesh Puja", pujari: "Pandit Ravi Sharma", amount: 5200, status: "completed" },
    { id: "2", date: "2026-11-22", ceremony: "Wedding Ceremony", pujari: "Priya Singh", amount: 15000, status: "completed" },
    { id: "3", date: "2026-11-25", ceremony: "Lakshmi Puja", pujari: "Vikram Patel", amount: 3800, status: "completed" },
    { id: "4", date: "2026-11-28", ceremony: "Mundan Ceremony", pujari: "Pandit Venkatesh", amount: 3100, status: "pending" },
    { id: "5", date: "2026-12-01", ceremony: "Housewarming", pujari: "Pandit Ravi Sharma", amount: 5500, status: "completed" },
  ])

  const _totalEarnings = earnings
    .filter(e => e.status === "completed")
    .reduce((sum, e) => sum + e.amount, 0)

  const pendingEarnings = earnings
    .filter(e => e.status === "pending")
    .reduce((sum, e) => sum + e.amount, 0)

  const monthlyTotal = 850000

  const monthlyBreakdown = earnings.reduce<Array<{ ceremony: string; amount: number }>>(
    (acc, entry) => {
      const existing = acc.find((item) => item.ceremony === entry.ceremony)
      if (existing) existing.amount += entry.amount
      else acc.push({ ceremony: entry.ceremony, amount: entry.amount })
      return acc
    },
    []
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold">Earnings</h3>
          <Button variant="outline" size="sm" onClick={() => { const blob = new Blob([["Ceremony,Amount,Date", ...earnings.map(e => `${e.ceremony},${e.amount},${e.date}`)].join("\n")], {type:"text/csv"}); const u = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=u; a.download="pujaquick-earnings.csv"; a.click(); URL.revokeObjectURL(u); toast.success("Earnings exported to CSV.") }}><Download className="size-4 mr-2" /> Export</Button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-success">₹{monthlyTotal.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Monthly Revenue</p>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-warning">₹{pendingEarnings.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground mt-1">Pending</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-primary/10 text-primary">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Monthly Earnings</h4>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {monthlyBreakdown.map((item) => (
              <div key={item.ceremony} className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">{item.ceremony}</p>
                <p className="font-semibold text-foreground">₹{item.amount.toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}