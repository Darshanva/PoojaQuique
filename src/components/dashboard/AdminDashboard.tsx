"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { useBookingsStore } from "@/lib/bookings-store"

export function AdminDashboard() {
  const { bookings } = useBookingsStore()
  const [adminUsers, setAdminUsers] = React.useState<Array<{ id: string; name: string; joinDate: string; bookings: number; role?: string }>>([])
  const [adminPayments, setAdminPayments] = React.useState<Array<{ id: string; transactionId: string; amount: number; status: string; userName: string; ceremony?: string }>>([])
  const [pujariCount, setPujariCount] = React.useState(0)
  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      const [uRes, pRes, puRes] = await Promise.all([
        fetch("/api/admin/users", { credentials: "include", cache: "no-store" }).catch(() => null),
        fetch("/api/admin/payments", { credentials: "include", cache: "no-store" }).catch(() => null),
        fetch("/api/admin/pujaris", { credentials: "include", cache: "no-store" }).catch(() => null),
      ])
      if (cancelled) return
      if (uRes?.ok) { const d = await uRes.json().catch(() => null) as { users?: typeof adminUsers } | null; if (d?.users) setAdminUsers(d.users) }
      if (pRes?.ok) { const d = await pRes.json().catch(() => null) as { payments?: typeof adminPayments } | null; if (d?.payments) setAdminPayments(d.payments) }
      if (puRes?.ok) { const d = await puRes.json().catch(() => null) as { pujaris?: unknown[] } | null; if (Array.isArray(d?.pujaris)) setPujariCount(d.pujaris.length) }
    })()
    return () => { cancelled = true }
  }, [])
  const totalBookings = bookings.length
  const totalUsers = adminUsers.length
  const revenue = adminPayments.filter((p) => p.status === "success").reduce((sum, p) => sum + Number(p.amount || 0), 0)
  const failedPayments = adminPayments.filter((p) => p.status === "failed")
  const pendingDisputes = bookings.filter((b) => b.refundRequested).length
  const fraudAlerts = failedPayments.length
  const users = adminUsers.slice(0, 5).map((u) => ({ name: u.name, joined: u.joinDate, bookings: u.bookings, status: "Active" }))
  const payments = adminPayments.slice(0, 5).map((p) => ({ tx: p.transactionId.slice(0, 18), amount: "₹" + Number(p.amount || 0).toLocaleString("en-IN"), type: "Booking", status: p.status === "success" ? "Paid" : p.status === "pending" ? "Pending" : p.status === "refunded" ? "Refunded" : "Failed" }))
  const disputes = bookings.filter((b) => b.refundRequested).slice(0, 5).map((b) => ({ user: b.customerName, amount: "₹" + Number(b.amount || 0).toLocaleString("en-IN"), reason: b.notes || "Refund requested", status: "Open" }))
  const activities = bookings.slice(0, 4).map((b) => ({ title: "Booking " + b.status, detail: b.ceremony + " · " + b.customerName, time: b.date || "", color: "#10B981" }))
  const [nowTs] = React.useState(() => Date.now())
  const chartBars = React.useMemo(() => {
    const now = nowTs; const buckets = [0, 0, 0, 0, 0]
    for (const b of bookings) { const t = new Date(b.createdAt).getTime(); if (Number.isNaN(t)) continue; const weeksAgo = Math.floor((now - t) / (7 * 86400000)); if (weeksAgo < 0) buckets[4]++; else if (weeksAgo < 5) buckets[4 - weeksAgo]++ }
    const max = Math.max(...buckets, 1)
    return buckets.map((v) => Math.max(4, Math.round((v / max) * 100)))
  }, [bookings, nowTs])
  const resolveDispute = async (bookingId: string) => {
    toast.success("Dispute review noted for booking " + bookingId.slice(0, 8) + ". Refund status is managed in Payments.")
  }

  return (
    <div className="max-w-[1500px]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Platform overview</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Live metrics across users, pujaris, payments, and safety.</p>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-4">
        {[
          { label: "Total users", value: String(totalUsers), sub: "Registered accounts", color: "#06B6D4" },
          { label: "Total pujaris", value: String(pujariCount), sub: "Pujari profiles", color: "#5847D6" },
          { label: "Total revenue", value: "₹" + revenue.toLocaleString("en-IN"), sub: "Paid payments", color: "#10B981" },
          { label: "Bookings", value: String(totalBookings), sub: "All bookings", color: "#F97316" },
          { label: "Disputes", value: String(pendingDisputes), sub: "Refund requests", color: "#EF4444" },
          { label: "Failed payments", value: String(fraudAlerts), sub: "Need attention", color: "#EC4899" },
        ].map((k) => (
          <div key={k.label} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">{k.label}</p>
                <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">{k.value}</p>
              </div>
            </div>
            <p className="text-[11px] font-semibold mt-3 text-primary">{k.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="card lg:col-span-2 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Platform analytics</h3>
            <select className="text-sm text-muted-foreground bg-surface border border-line rounded-lg px-3 py-2">
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="h-56 flex items-end gap-2 px-2 pt-3 pb-2 border-b border-line">
            {chartBars.map((v, i) => (
              <div
                key={i}
                className="flex-1 bg-gradient-to-t from-primary to-secondary rounded-t-lg relative group"
                style={{ height: `${v}%` }}
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface text-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                  {v}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center text-[11px] text-muted-foreground mt-3 tracking-widest uppercase font-medium">
            <span>W1</span>
            <span>W2</span>
            <span>W3</span>
            <span>W4</span>
            <span>Current</span>
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent activity</h3>
          </div>
          <div className="space-y-3">
            {activities.map((a) => (
              <div key={a.title} className="flex items-start gap-3 p-3 rounded-xl bg-muted border border-line">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{ background: `${a.color}20`, color: a.color }}
                >
                  ✓
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] font-semibold truncate text-foreground">{a.title}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{a.detail}</p>
                </div>
                <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold">Users</h3>
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">{totalUsers}</span>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full text-sm">
              <thead className="text-muted-foreground border-b border-line">
                <tr>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-left">User</th>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-left">Joined</th>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-left">Bookings</th>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.name} className="hover:bg-canvas/60 transition text-[13px]">
                    <td className="py-4 font-medium text-foreground">{u.name}</td>
                    <td className="py-4 text-muted-foreground">{u.joined}</td>
                    <td className="py-4 text-muted-foreground">{u.bookings}</td>
                    <td className="py-4 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          u.status === "Active"
                            ? "bg-success/10 text-success"
                            : u.status === "Pending"
                              ? "bg-warning/10 text-warning"
                              : "bg-danger/10 text-danger"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold">Payments</h3>
            <span className="text-xs font-bold text-success uppercase tracking-wider">{"₹" + revenue.toLocaleString("en-IN")}</span>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full text-sm">
              <thead className="text-muted-foreground border-b border-line">
                <tr>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-left">Transaction</th>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-left">Amount</th>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-left">Type</th>
                  <th className="font-medium uppercase tracking-[0.1em] text-[11px] pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((p) => (
                  <tr key={p.tx} className="hover:bg-canvas/60 transition text-[13px]">
                    <td className="py-4 font-medium text-foreground">{p.tx}</td>
                    <td className="py-4 text-muted-foreground">{p.amount}</td>
                    <td className="py-4 text-muted-foreground">{p.type}</td>
                    <td className="py-4 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          p.status === "Paid"
                            ? "bg-success/10 text-success"
                            : p.status === "Pending"
                              ? "bg-warning/10 text-warning"
                              : "bg-danger/10 text-danger"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-4 sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold">Disputes</h3>
            <span className="text-xs font-bold text-danger uppercase tracking-wider">{pendingDisputes} open</span>
          </div>
          <div className="space-y-3">
            {disputes.map((d) => (
              <div
                key={d.user}
                className="flex items-center justify-between p-3 rounded-xl bg-muted border border-line hover:bg-canvas transition"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold truncate text-foreground">{d.user}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {d.amount} · {d.reason}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-surface border border-line text-[10px] font-semibold text-foreground">
                    {d.status}
                  </span>
                  <button onClick={() => toast.success("Refund request noted. Process it from Payments (Refund) to complete the refund.")} className="text-[11px] font-semibold text-primary hover:underline">Resolve</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <h3 className="text-lg font-semibold mb-5">Fraud detection</h3>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between p-3 rounded-xl bg-warning/10 border border-warning/20">
              <div>
                <p className="text-[12px] font-semibold text-warning">Failed payments</p>
                <p className="text-[10px] text-muted-foreground">{failedPayments.length} payment(s) failed</p>
              </div>
              <span className="text-[11px] font-bold text-warning">Review</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-warning/10 border border-warning/20">
              <div>
                <p className="text-[12px] font-semibold text-warning">Pending payments</p>
                <p className="text-[10px] text-muted-foreground">{adminPayments.filter((p) => p.status === "pending").length} awaiting completion</p>
              </div>
              <span className="text-[11px] font-bold text-warning">Monitor</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-danger/10 border border-danger/20">
              <div>
                <p className="text-[12px] font-semibold text-danger">Refunds processed</p>
                <p className="text-[10px] text-muted-foreground">{adminPayments.filter((p) => p.status === "refunded").length} refunded payment(s)</p>
              </div>
              <span className="text-[11px] font-bold text-danger">Blocked</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted border border-line">
              <div>
                <p className="text-[12px] font-semibold text-foreground">Clean sweep</p>
                <p className="text-[10px] text-muted-foreground">{adminPayments.filter((p) => p.status === "success").length} paid transactions</p>
              </div>
              <span className="text-[11px] font-bold text-success">Clear</span>
            </div>
          </div>
        </div>
      </section>

      <p className="text-center text-[11px] text-muted-foreground py-8">© 2026 PujaQuick · Platform administration</p>
    </div>
  )
}
