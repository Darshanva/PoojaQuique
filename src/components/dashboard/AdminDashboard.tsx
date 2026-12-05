"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { useBookingsStore } from "@/lib/bookings-store"

export function AdminDashboard() {
  const { bookings } = useBookingsStore()
  const totalBookings = bookings.length || 1842
  const pendingDisputes = 12
  const fraudAlerts = 4

  const users = [
    { name: "Darshan Patel", joined: "Nov 1, 2026", bookings: 14, status: "Active" },
    { name: "Priya Sharma", joined: "Oct 22, 2026", bookings: 3, status: "Active" },
    { name: "Ramesh Verma", joined: "Oct 15, 2026", bookings: 7, status: "Pending" },
    { name: "Anil Kumar", joined: "Sep 30, 2026", bookings: 1, status: "Suspended" },
  ]

  const payments = [
    { tx: "Payout · SS", amount: "₹8,200", type: "Payout", status: "Paid" },
    { tx: "Booking · PS", amount: "₹3,500", type: "Booking", status: "Paid" },
    { tx: "Wallet top-up", amount: "₹1,200", type: "Wallet", status: "Pending" },
    { tx: "Refund · RV", amount: "−₹420", type: "Refund", status: "Failed" },
  ]

  const disputes = [
    { user: "Priya Sharma", amount: "₹3,500", reason: "Service not delivered", status: "Open" },
    { user: "Ramesh Verma", amount: "₹1,200", reason: "Pujari late arrival", status: "Reviewing" },
    { user: "Anil Kumar", amount: "₹2,800", reason: "Payment mismatch", status: "Open" },
  ]

  const activities = [
    { title: "New user signup", detail: "Darshan Patel joined", time: "2h ago", color: "#10B981" },
    { title: "Payout processed", detail: "₹8,200 to Shri Sharma Ji", time: "5h ago", color: "#06B6D4" },
    { title: "Fraud alert", detail: "Unusual activity flagged", time: "12h ago", color: "#F97316" },
    { title: "Dispute opened", detail: "Booking ₹1,200 contested", time: "1d ago", color: "#EF4444" },
  ]

  return (
    <div className="max-w-[1500px]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Platform overview</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Live metrics across users, pujaris, payments, and safety.</p>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-4">
        {[
          { label: "Total users", value: "12,548", sub: "+8.2% this month", color: "#06B6D4" },
          { label: "Total pujaris", value: "342", sub: "96% verified", color: "#5847D6" },
          { label: "Total revenue", value: "₹2.4M", sub: "+12.4% vs last month", color: "#10B981" },
          { label: "Bookings", value: String(totalBookings), sub: "+6.1% this week", color: "#F97316" },
          { label: "Disputes", value: String(pendingDisputes), sub: "2 require action", color: "#EF4444" },
          { label: "Fraud alerts", value: String(fraudAlerts), sub: "Investigating", color: "#EC4899" },
        ].map((k) => (
          <div key={k.label} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">{k.label}</p>
                <p className="text-[28px] font-extrabold tracking-tight mt-1.5">{k.value}</p>
              </div>
            </div>
            <p className="text-[11px] font-semibold mt-3 text-primary">{k.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="card lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Platform analytics</h3>
            <select className="text-sm text-muted-foreground bg-surface border border-line rounded-lg px-3 py-2">
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="h-56 flex items-end gap-2 px-2 pt-3 pb-2 border-b border-line">
            {[45, 78, 62, 90, 55].map((v, i) => (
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

        <div className="card p-6">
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
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold">Users</h3>
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">12,548</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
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

        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold">Payments</h3>
            <span className="text-xs font-bold text-success uppercase tracking-wider">₹2.4M</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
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
        <div className="card p-6 lg:col-span-2">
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
                  <button onClick={() => toast.success("Dispute marked as resolved.")} className="text-[11px] font-semibold text-primary hover:underline">Resolve</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-5">Fraud detection</h3>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between p-3 rounded-xl bg-warning/10 border border-warning/20">
              <div>
                <p className="text-[12px] font-semibold text-warning">Unusual activity</p>
                <p className="text-[10px] text-muted-foreground">Multiple rapid bookings</p>
              </div>
              <span className="text-[11px] font-bold text-warning">Review</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-warning/10 border border-warning/20">
              <div>
                <p className="text-[12px] font-semibold text-warning">Mismatched location</p>
                <p className="text-[10px] text-muted-foreground">Device flagged in Delhi</p>
              </div>
              <span className="text-[11px] font-bold text-warning">Monitor</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-danger/10 border border-danger/20">
              <div>
                <p className="text-[12px] font-semibold text-danger">Blocked transaction</p>
                <p className="text-[10px] text-muted-foreground">₹5,000 fraud attempt</p>
              </div>
              <span className="text-[11px] font-bold text-danger">Blocked</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted border border-line">
              <div>
                <p className="text-[12px] font-semibold text-foreground">Clean sweep</p>
                <p className="text-[10px] text-muted-foreground">214 transactions safe</p>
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
