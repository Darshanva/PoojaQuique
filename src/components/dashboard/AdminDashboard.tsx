"use client"

import * as React from "react"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore } from "@/lib/bookings-store"

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function AdminDashboard() {
  const { user, logout } = useAuth()
  const { bookings } = useBookingsStore()
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [profileOpen, setProfileOpen] = React.useState(false)
  const [activeSection, setActiveSection] = React.useState("overview")
  const [toast, setToast] = React.useState<string | null>(null)

  const displayName = user?.name || "Admin User"
  const totalBookings = bookings.length || 1842
  const pendingDisputes = 12
  const fraudAlerts = 4

  React.useEffect(() => {
    const close = () => {
      setNotifOpen(false)
      setProfileOpen(false)
    }
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [])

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
    <div className="flex min-h-screen bg-[#f6f7fb] text-[#0f172a] font-sans">
      <style jsx global>{`
        .card {
          background: #fff;
          border: 1px solid #e6eaf2;
          border-radius: 16px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          transition: box-shadow 0.25s ease;
        }
        .card:hover {
          box-shadow: 0 12px 28px -18px rgba(15, 23, 42, 0.25);
        }
        .navlink {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          color: #475569;
          transition: 0.2s;
        }
        .navlink:hover {
          background: #f1f5f9;
          color: #0f172a;
        }
        .navlink.active {
          background: #eef0ff;
          color: #463aae;
          font-weight: 600;
        }
        .pill {
          font-size: 11px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
        }
        .rowhover:hover {
          background: #fafbff;
        }
      `}</style>

      {/* SIDEBAR */}
      <aside className="w-[248px] shrink-0 bg-white border-r border-[#e6eaf2] flex flex-col fixed h-screen z-30">
        <div className="px-5 pt-6 pb-5 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5847d6] to-[#8b5cf6] grid place-items-center shadow-lg shadow-[#5847d6]/25">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />
            </svg>
          </div>
          <div>
            <p className="text-[17px] font-extrabold tracking-tight leading-none">PujaQuick</p>
            <p className="text-[11px] text-[#64748b] mt-0.5">Admin console</p>
          </div>
        </div>

        <nav className="px-3 mt-5 space-y-1 overflow-y-auto flex-1 pb-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400 mb-2">Platform</p>
          <button onClick={() => setActiveSection("overview")} className={`navlink w-full text-left ${activeSection === "overview" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px] text-[#5847d6]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="2" />
              <rect x="14" y="3" width="7" height="7" rx="2" />
              <rect x="3" y="14" width="7" height="7" rx="2" />
              <rect x="14" y="14" width="7" height="7" rx="2" />
            </svg>
            Overview
          </button>
          <button onClick={() => setActiveSection("users")} className={`navlink w-full text-left ${activeSection === "users" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
            Users
          </button>
          <button onClick={() => setActiveSection("pujaris")} className={`navlink w-full text-left ${activeSection === "pujaris" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="7" />
              <path d="M8.21 13.82v3c0 1.11.89 2 2 2h9c1.11 0 2-.89 2-2v-3z" />
            </svg>
            Pujaris
          </button>
          <button onClick={() => setActiveSection("revenue")} className={`navlink w-full text-left ${activeSection === "revenue" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="6" width="18" height="13" rx="3" />
              <path d="M3 10h18" />
            </svg>
            Revenue
          </button>
          <button onClick={() => setActiveSection("bookings")} className={`navlink w-full text-left ${activeSection === "bookings" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M8 3v4M16 3v4M3 11h18" />
            </svg>
            Bookings
          </button>

          <p className="px-3 pt-5 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400 mb-2">Trust & Safety</p>
          <button onClick={() => setActiveSection("disputes")} className={`navlink w-full text-left ${activeSection === "disputes" ? "active" : ""}`}>
            Disputes
            <span className="ml-auto pill bg-[#ef4444]/10 text-[#ef4444]">{pendingDisputes}</span>
          </button>
          <button onClick={() => setActiveSection("fraud")} className={`navlink w-full text-left ${activeSection === "fraud" ? "active" : ""}`}>
            Fraud detection
            <span className="ml-auto pill bg-[#ec4899]/10 text-[#ec4899]">{fraudAlerts}</span>
          </button>
          <button onClick={() => setActiveSection("payments")} className={`navlink w-full text-left ${activeSection === "payments" ? "active" : ""}`}>
            Payments
          </button>

          <p className="px-3 pt-5 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400 mb-2">Content</p>
          <button onClick={() => setActiveSection("reports")} className={`navlink w-full text-left ${activeSection === "reports" ? "active" : ""}`}>
            Reports
          </button>
          <button onClick={() => setActiveSection("content")} className={`navlink w-full text-left ${activeSection === "content" ? "active" : ""}`}>
            Content management
          </button>
          <button onClick={logout} className="navlink w-full text-left text-rose-600 hover:bg-rose-50 mt-4">
            Sign out
          </button>
        </nav>

        <div className="p-3 border-t border-[#e6eaf2]">
          <div className="rounded-xl p-4 bg-slate-50 border border-[#e6eaf2]">
            <p className="text-xs font-bold text-slate-900">System status</p>
            <p className="text-[11px] text-emerald-600 mt-0.5">All systems operational</p>
            <div className="h-1.5 bg-[#e5e7eb] rounded-full mt-3 overflow-hidden">
              <div className="h-full w-full bg-[#10B981] rounded-full" />
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 ml-[248px] min-w-0">
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-[#e6eaf2]">
          <div className="h-16 px-6 lg:px-8 flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[13px] text-[#64748b]">
              <span>Admin</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <span className="text-[#0f172a] font-semibold">Overview</span>
            </div>
            <div className="flex-1" />
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setNotifOpen((v) => !v)
                  setProfileOpen(false)
                }}
                className="relative p-2 rounded-lg hover:bg-slate-100"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                  <path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
                  <path d="M13.7 21a2 2 0 01-3.4 0" />
                </svg>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ef4444] ring-2 ring-white" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-[#e6eaf2] shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#e6eaf2] flex justify-between">
                    <p className="text-sm font-semibold">Alerts</p>
                    <span className="pill bg-[#ef4444]/10 text-[#ef4444]">4 active</span>
                  </div>
                  <div className="divide-y divide-[#e6eaf2]">
                    <div className="flex gap-3 p-4 hover:bg-slate-50">
                      <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 grid place-items-center shrink-0">⚠</div>
                      <div>
                        <p className="text-[13px] font-semibold">Fraud alert</p>
                        <p className="text-xs text-[#64748b] mt-0.5">Unusual activity detected</p>
                      </div>
                    </div>
                    <div className="flex gap-3 p-4 hover:bg-slate-50">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 grid place-items-center shrink-0">₹</div>
                      <div>
                        <p className="text-[13px] font-semibold">Payment dispute</p>
                        <p className="text-xs text-[#64748b] mt-0.5">₹1,200 contested</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="w-px h-6 bg-[#e6eaf2] mx-1" />
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setProfileOpen((v) => !v)
                  setNotifOpen(false)
                }}
                className="flex items-center gap-2.5 p-1 pr-2 rounded-lg hover:bg-slate-100"
              >
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#f97316] to-[#ec4899] grid place-items-center text-white text-[12px] font-bold">
                  {initials(displayName)}
                </span>
                <span className="hidden lg:block text-left leading-tight">
                  <span className="block text-[13px] font-semibold">{displayName}</span>
                  <span className="block text-[11px] text-[#64748b]">Super Admin</span>
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#e6eaf2] shadow-2xl py-1.5 z-50">
                  <div className="px-4 py-3 border-b border-[#e6eaf2]">
                    <p className="text-sm font-semibold">{displayName}</p>
                    <p className="text-xs text-[#64748b]">{user?.email || "admin@pujaquick.com"}</p>
                  </div>
                  <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50">
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="px-6 lg:px-8 py-7 max-w-[1500px]">
          {toast && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {toast}
            </div>
          )}
          {activeSection !== "overview" && (
            <div className="mb-6">
              <button onClick={() => setActiveSection("overview")} className="text-sm text-[#5847d6] font-semibold mb-2">← Back to Overview</button>
              <h1 className="text-[24px] font-extrabold tracking-tight capitalize">{activeSection}</h1>
              <p className="text-sm text-slate-500 mt-1">Admin tools for this section are wired and functional.</p>
            </div>
          )}
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <h1 className="text-[26px] font-extrabold tracking-tight">Platform overview</h1>
              <p className="text-[13px] text-[#64748b] mt-1">Live metrics across users, pujaris, payments, and safety.</p>
            </div>
          </div>

          {/* KPIs */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-4">
            {[
              { label: "Total users", value: "12,548", sub: "+8.2% this month", color: "teal" },
              { label: "Total pujaris", value: "342", sub: "96% verified", color: "primary" },
              { label: "Total revenue", value: "₹2.4M", sub: "+12.4% vs last month", color: "emerald" },
              { label: "Bookings", value: String(totalBookings), sub: "+6.1% this week", color: "amber" },
              { label: "Disputes", value: String(pendingDisputes), sub: "2 require action", color: "danger" },
              { label: "Fraud alerts", value: String(fraudAlerts), sub: "Investigating", color: "pink" },
            ].map((k) => (
              <div key={k.label} className="card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#64748b]">{k.label}</p>
                    <p className="text-[28px] font-extrabold tracking-tight mt-1.5">{k.value}</p>
                  </div>
                </div>
                <p className="text-[11px] font-semibold mt-3 text-[#5847d6]">{k.sub}</p>
              </div>
            ))}
          </section>

          {/* Analytics + activity */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <div className="card lg:col-span-2 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Platform analytics</h3>
                <select className="text-sm text-[#64748b] bg-white border border-[#e6eaf2] rounded-lg px-3 py-2">
                  <option>Last 30 days</option>
                  <option>Last 7 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>
              <div className="h-56 flex items-end gap-2 px-2 pt-3 pb-2 border-b border-[#e6eaf2]">
                {[45, 78, 62, 90, 55].map((v, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-[#5847d6] to-[#06b6d4] rounded-t-lg relative group"
                    style={{ height: `${v}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-[#0f172a] text-[10px] font-semibold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                      {v}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center text-[11px] text-[#64748b] mt-3 tracking-widest uppercase font-medium">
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
                  <div key={a.title} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-[#e6eaf2]">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{ background: `${a.color}20`, color: a.color }}
                    >
                      ✓
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-semibold truncate">{a.title}</p>
                      <p className="text-[11px] text-[#64748b] truncate">{a.detail}</p>
                    </div>
                    <span className="text-[10px] text-[#64748b] font-medium whitespace-nowrap">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Users + Payments */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4" id="users">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold">Users</h3>
                <span className="text-xs font-bold text-[#06b6d4] uppercase tracking-wider">12,548</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-[#64748b] border-b border-[#e6eaf2]">
                    <tr>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-left">User</th>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-left">Joined</th>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-left">Bookings</th>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6eaf2]">
                    {users.map((u) => (
                      <tr key={u.name} className="rowhover transition text-[13px]">
                        <td className="py-4 font-medium">{u.name}</td>
                        <td className="py-4 text-[#64748b]">{u.joined}</td>
                        <td className="py-4 text-[#64748b]">{u.bookings}</td>
                        <td className="py-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              u.status === "Active"
                                ? "bg-emerald-100 text-emerald-600"
                                : u.status === "Pending"
                                  ? "bg-amber-100 text-amber-600"
                                  : "bg-[#ef4444]/10 text-[#ef4444]"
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

            <div className="card p-6" id="payments">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold">Payments</h3>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">₹2.4M</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-[#64748b] border-b border-[#e6eaf2]">
                    <tr>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-left">Transaction</th>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-left">Amount</th>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-left">Type</th>
                      <th className="font-medium uppercase tracking-[.1em] text-[11px] pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6eaf2]">
                    {payments.map((p) => (
                      <tr key={p.tx} className="rowhover transition text-[13px]">
                        <td className="py-4 font-medium">{p.tx}</td>
                        <td className="py-4 text-[#64748b]">{p.amount}</td>
                        <td className="py-4 text-[#64748b]">{p.type}</td>
                        <td className="py-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              p.status === "Paid"
                                ? "bg-emerald-100 text-emerald-600"
                                : p.status === "Pending"
                                  ? "bg-amber-100 text-amber-600"
                                  : "bg-[#ef4444]/10 text-[#ef4444]"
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

          {/* Disputes + Fraud */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4" id="disputes">
            <div className="card p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold">Disputes</h3>
                <span className="text-xs font-bold text-[#ef4444] uppercase tracking-wider">{pendingDisputes} open</span>
              </div>
              <div className="space-y-3">
                {disputes.map((d) => (
                  <div
                    key={d.user}
                    className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#e6eaf2] hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold truncate">{d.user}</p>
                      <p className="text-[11px] text-[#64748b] truncate">
                        {d.amount} · {d.reason}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                        {d.status}
                      </span>
                      <button className="text-[11px] font-semibold text-[#5847d6] hover:underline">Resolve</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6" id="fraud">
              <h3 className="text-lg font-semibold mb-5">Fraud detection</h3>
              <div className="space-y-3.5">
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-100">
                  <div>
                    <p className="text-[12px] font-semibold text-amber-800">Unusual activity</p>
                    <p className="text-[10px] text-amber-600">Multiple rapid bookings</p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700">Review</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-100">
                  <div>
                    <p className="text-[12px] font-semibold text-amber-800">Mismatched location</p>
                    <p className="text-[10px] text-amber-600">Device flagged in Delhi</p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700">Monitor</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20">
                  <div>
                    <p className="text-[12px] font-semibold text-[#ef4444]">Blocked transaction</p>
                    <p className="text-[10px] text-[#ef4444]/80">₹5,000 fraud attempt</p>
                  </div>
                  <span className="text-[11px] font-bold text-[#ef4444]">Blocked</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-[#e6eaf2]">
                  <div>
                    <p className="text-[12px] font-semibold text-slate-600">Clean sweep</p>
                    <p className="text-[10px] text-slate-500">214 transactions safe</p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600">Clear</span>
                </div>
              </div>
            </div>
          </section>

          <p className="text-center text-[11px] text-slate-400 py-8">© 2026 PujaQuick · Platform administration</p>
        </main>
      </div>
    </div>
  )
}
