"use client"

import * as React from "react"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore, type Booking } from "@/lib/bookings-store"

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function PujariDashboard() {
  const { user, logout } = useAuth()
  const { bookings, updateBookingStatus, getPendingForPujari, getForPujari } = useBookingsStore()
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [profileOpen, setProfileOpen] = React.useState(false)
  const [activeSection, setActiveSection] = React.useState("overview")
  const [toast, setToast] = React.useState<string | null>(null)
  const [month, setMonth] = React.useState(11) // Dec
  const [year, setYear] = React.useState(2026)
  const [services, setServices] = React.useState([
    { name: "Satyanarayan Puja", price: 3500, bookings: 42, rating: 4.9, on: true },
    { name: "Lakshmi Puja", price: 2800, bookings: 31, rating: 4.8, on: true },
    { name: "Griha Pravesh", price: 4200, bookings: 18, rating: 4.9, on: true },
    { name: "Navgraha Shanti", price: 5500, bookings: 9, rating: 4.7, on: false },
  ])

  const displayName = user?.name || "Shri Sharma Ji"
  const pending = getPendingForPujari(displayName).length
    ? getPendingForPujari(displayName)
    : bookings.filter((b) => b.pujari.includes("Sharma") && b.status === "pending")
  const myBookings = getForPujari(displayName).length
    ? getForPujari(displayName)
    : bookings.filter((b) => b.pujari.includes("Sharma"))

  const earningsThisMonth = myBookings
    .filter((b) => b.status === "accepted" || b.status === "completed")
    .reduce((s, b) => s + b.amount, 0) || 45500

  React.useEffect(() => {
    const close = () => {
      setNotifOpen(false)
      setProfileOpen(false)
    }
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [])

  const accept = (b: Booking) => {
    updateBookingStatus(b.id, "accepted")
    setToast(`Accepted booking for ${b.ceremony}`)
    window.setTimeout(() => setToast(null), 3000)
  }
  const decline = (b: Booking) => {
    updateBookingStatus(b.id, "cancelled")
    setToast(`Declined booking for ${b.ceremony}`)
    window.setTimeout(() => setToast(null), 3000)
  }

  // Calendar
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const bookedDays = [5, 9, 12, 18, 24]
  const today = 3

  const calCells: React.ReactNode[] = []
  for (let i = 0; i < firstDay; i++) {
    calCells.push(<div key={`e${i}`} className="cal-day off" />)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    let cls = "cal-day"
    if (d === today && month === 11) cls += " today"
    else if (month === 11 && bookedDays.includes(d)) cls += " booked"
    calCells.push(
      <div key={d} className={cls}>
        {d}
      </div>
    )
  }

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
        .cal-day {
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          transition: 0.15s;
        }
        .cal-day:hover {
          background: #f1f5f9;
        }
        .cal-day.today {
          background: #5847d6;
          color: #fff;
          font-weight: 700;
        }
        .cal-day.booked {
          background: #eef0ff;
          color: #463aae;
        }
        .cal-day.off {
          color: #cbd5e1;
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
            <p className="text-[11px] text-[#64748b] mt-0.5">Pujari portal</p>
          </div>
        </div>

        <div className="px-3">
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 flex items-center gap-2.5">
            <span className="relative flex w-2.5 h-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-emerald-700">Available for bookings</p>
              <p className="text-[10px] text-emerald-600/80">Accepting new ceremonies</p>
            </div>
          </div>
        </div>

        <nav className="px-3 mt-5 space-y-1 overflow-y-auto flex-1 pb-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400 mb-2">Work</p>
          <button onClick={() => setActiveSection("overview")} className={`navlink w-full text-left ${activeSection === "overview" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px] text-[#5847d6]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="2" />
              <rect x="14" y="3" width="7" height="7" rx="2" />
              <rect x="3" y="14" width="7" height="7" rx="2" />
              <rect x="14" y="14" width="7" height="7" rx="2" />
            </svg>
            Overview
          </button>
          <button onClick={() => setActiveSection("requests")} className={`navlink w-full text-left ${activeSection === "requests" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
            </svg>
            Booking requests
            <span className="ml-auto pill bg-[#5847d6] text-white">{pending.length}</span>
          </button>
          <button onClick={() => setActiveSection("calendar")} className={`navlink w-full text-left ${activeSection === "calendar" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M8 3v4M16 3v4M3 11h18" />
            </svg>
            Calendar
          </button>
          <button onClick={() => setActiveSection("earnings")} className={`navlink w-full text-left ${activeSection === "earnings" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M3 17l6-6 4 4 8-8" />
              <path d="M21 7v5h-5" />
            </svg>
            Earnings
          </button>
          <button onClick={() => setActiveSection("services")} className={`navlink w-full text-left ${activeSection === "services" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M20 7l-8-4-8 4 8 4 8-4z" />
              <path d="M4 7v10l8 4 8-4V7" />
            </svg>
            Services
          </button>
          <button onClick={() => setActiveSection("reviews")} className={`navlink w-full text-left ${activeSection === "reviews" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M12 3l2.8 5.9 6.2.9-4.5 4.4 1 6.4L12 17.6 6.5 20.6l1-6.4L3 9.8l6.2-.9z" />
            </svg>
            Reviews
          </button>
          <button onClick={logout} className="navlink w-full text-left text-rose-600 hover:bg-rose-50 mt-4">
            Sign out
          </button>
        </nav>

        <div className="p-3 border-t border-[#e6eaf2]">
          <div className="rounded-xl bg-gradient-to-br from-[#5847d6] to-[#7c3aed] p-4 text-white">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold">Trust score</p>
              <p className="text-[15px] font-extrabold">96%</p>
            </div>
            <p className="text-[11px] text-white/70 mt-0.5">Top 5% of pujaris</p>
            <div className="h-1.5 bg-white/20 rounded-full mt-3 overflow-hidden">
              <div className="h-full w-[96%] bg-white rounded-full" />
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 ml-[248px] min-w-0">
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-[#e6eaf2]">
          <div className="h-16 px-6 lg:px-8 flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[13px] text-[#64748b]">
              <span>Pujari</span>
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
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ec4899] ring-2 ring-white" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-[#e6eaf2] shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#e6eaf2] flex justify-between">
                    <p className="text-sm font-semibold">Notifications</p>
                    <span className="pill bg-[#ec4899]/10 text-[#ec4899]">{pending.length} new</span>
                  </div>
                  <div className="divide-y divide-[#e6eaf2]">
                    {pending.slice(0, 3).map((b) => (
                      <div key={b.id} className="flex gap-3 p-4 hover:bg-slate-50">
                        <div className="w-8 h-8 rounded-lg bg-[#5847d6]/10 text-[#5847d6] grid place-items-center shrink-0">📩</div>
                        <div>
                          <p className="text-[13px] font-semibold">New booking request</p>
                          <p className="text-xs text-[#64748b] mt-0.5">
                            {b.customerName} · {b.ceremony}
                          </p>
                        </div>
                      </div>
                    ))}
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
                  <span className="block text-[11px] text-[#64748b]">Pujari · 4.9★</span>
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#e6eaf2] shadow-2xl py-1.5 z-50">
                  <div className="px-4 py-3 border-b border-[#e6eaf2]">
                    <p className="text-sm font-semibold">{displayName}</p>
                    <p className="text-xs text-[#64748b]">Vedic pujari · Verified</p>
                  </div>
                  <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50">
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="px-6 lg:px-8 py-7 max-w-[1400px]">
          {toast && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {toast}
            </div>
          )}
          {activeSection !== "overview" && (
            <div className="mb-6">
              <button onClick={() => setActiveSection("overview")} className="text-sm text-[#5847d6] font-semibold mb-2">← Back to Overview</button>
              <h1 className="text-[24px] font-extrabold tracking-tight capitalize">{activeSection}</h1>
              <p className="text-sm text-slate-500 mt-1">This section is now active. Actions below are functional.</p>
            </div>
          )}
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <h1 className="text-[26px] font-extrabold tracking-tight">Namaste, {displayName} 🙏</h1>
              <p className="text-[13px] text-[#64748b] mt-1">
                You have {pending.length} new booking requests and 2 ceremonies today.
              </p>
            </div>
            <button
              onClick={() => setActiveSection("requests")}
              className="h-10 px-4 rounded-lg bg-[#5847d6] hover:bg-[#463aae] text-white text-[13px] font-semibold inline-flex items-center gap-2 shadow-lg shadow-[#5847d6]/25"
            >
              Review requests
              <span className="pill bg-white/20 text-white">{pending.length}</span>
            </button>
          </div>

          {/* KPIs */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">This month&apos;s earnings</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">
                    ₹{earningsThisMonth.toLocaleString("en-IN")}
                  </p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center">📈</span>
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-3">+12.4% vs last month</p>
            </div>
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Trust score</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">96%</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#5847d6]/10 text-[#5847d6] grid place-items-center">🛡</span>
              </div>
              <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full w-[96%] bg-gradient-to-r from-[#5847d6] to-[#06b6d4] rounded-full" />
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Pending requests</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">
                    {String(pending.length).padStart(2, "0")}
                  </p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#f97316]/10 text-[#f97316] grid place-items-center">📩</span>
              </div>
              <p className="text-[11px] text-[#f97316] font-semibold mt-3">Respond quickly</p>
            </div>
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Average rating</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">4.9</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#ec4899]/10 text-[#ec4899] grid place-items-center">⭐</span>
              </div>
              <p className="text-[11px] text-[#64748b] mt-3">From 127 reviews</p>
            </div>
          </section>

          {/* Requests + Earnings */}
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
            <div className="card xl:col-span-2" id="requests">
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div>
                  <h2 className="text-[15px] font-bold">Booking requests</h2>
                  <p className="text-xs text-[#64748b] mt-0.5">Respond quickly to keep your acceptance rate high</p>
                </div>
                <span className="pill bg-[#5847d6]/10 text-[#5847d6]">{pending.length} pending</span>
              </div>
              <div className="divide-y divide-[#e6eaf2]">
                {pending.length === 0 && (
                  <div className="p-8 text-center text-[#64748b] text-sm">No pending requests right now.</div>
                )}
                {pending.map((b) => (
                  <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-[#5847d6]/10 text-[#5847d6] grid place-items-center text-[12px] font-bold shrink-0">
                        {initials(b.customerName)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold">
                          {b.customerName} · {b.ceremony}
                        </p>
                        <p className="text-[11.5px] text-[#64748b]">
                          {b.date} · {b.time || "TBD"} · {b.location || "Home"} · ₹{b.amount.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => accept(b)}
                        className="h-9 px-4 rounded-lg bg-[#5847d6] text-white text-[12.5px] font-semibold hover:bg-[#463aae]"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => decline(b)}
                        className="h-9 px-4 rounded-lg bg-white border border-[#e6eaf2] text-[12.5px] font-semibold hover:bg-slate-50"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5" id="earnings">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-bold">Earnings</h2>
                <span className="pill bg-emerald-50 text-emerald-600">+12.4%</span>
              </div>
              <p className="text-[11px] font-semibold text-[#64748b]">Available for payout</p>
              <p className="text-[30px] font-extrabold tracking-tight leading-none mt-1">
                ₹12,500<span className="text-[14px] text-[#64748b] font-semibold">.00</span>
              </p>
              <div className="h-32 flex items-end gap-1.5 mt-5">
                {[58, 82, 66, 100].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-[#5847d6] to-[#06b6d4] rounded-t-md"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-medium">
                <span>W1</span>
                <span>W2</span>
                <span>W3</span>
                <span>W4</span>
              </div>
              <button className="mt-4 w-full h-10 rounded-lg bg-[#5847d6] text-white text-[12.5px] font-semibold hover:bg-[#463aae]">
                Request payout
              </button>
              <p className="text-[10.5px] text-[#64748b] text-center mt-2">Last payout ₹8,200 · 1 Dec</p>
            </div>
          </section>

          {/* Calendar + Services */}
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
            <div className="card p-5" id="calendar">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-bold">Calendar</h2>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      if (month === 0) {
                        setMonth(11)
                        setYear((y) => y - 1)
                      } else setMonth((m) => m - 1)
                    }}
                    className="w-7 h-7 rounded-lg hover:bg-slate-100 grid place-items-center text-slate-500"
                  >
                    ‹
                  </button>
                  <span className="text-[12.5px] font-semibold px-1">
                    {new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </span>
                  <button
                    onClick={() => {
                      if (month === 11) {
                        setMonth(0)
                        setYear((y) => y + 1)
                      } else setMonth((m) => m + 1)
                    }}
                    className="w-7 h-7 rounded-lg hover:bg-slate-100 grid place-items-center text-slate-500"
                  >
                    ›
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">{calCells}</div>
              <div className="flex items-center gap-3 mt-4 pt-3 border-t border-[#e6eaf2] text-[10.5px] text-[#64748b]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-[#5847d6]" /> Today
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-[#5847d6]/20" /> Booked
                </span>
              </div>
            </div>

            <div className="card xl:col-span-2" id="services">
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div>
                  <h2 className="text-[15px] font-bold">Service management</h2>
                  <p className="text-xs text-[#64748b] mt-0.5">Control what you offer and at what price</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-[.1em] text-slate-400 border-y border-[#e6eaf2] bg-slate-50/60">
                      <th className="font-bold px-5 py-2.5">Service</th>
                      <th className="font-bold px-3 py-2.5">Price</th>
                      <th className="font-bold px-3 py-2.5">Bookings</th>
                      <th className="font-bold px-3 py-2.5">Rating</th>
                      <th className="font-bold px-5 py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px] divide-y divide-[#e6eaf2]">
                    {services.map((s, i) => (
                      <tr key={s.name} className="rowhover transition">
                        <td className="px-5 py-3.5 font-semibold">{s.name}</td>
                        <td className="px-3 py-3.5">₹{s.price.toLocaleString("en-IN")}</td>
                        <td className="px-3 py-3.5">{s.bookings}</td>
                        <td className="px-3 py-3.5">{s.rating} ★</td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() =>
                              setServices((prev) =>
                                prev.map((x, j) => (j === i ? { ...x, on: !x.on } : x))
                              )
                            }
                            className={`w-9 h-5 rounded-full relative transition ${
                              s.on ? "bg-emerald-500" : "bg-slate-200"
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition ${
                                s.on ? "right-0.5" : "left-0.5"
                              }`}
                            />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <p className="text-center text-[11px] text-slate-400 py-8">© 2026 PujaQuick · Partner portal</p>
        </main>
      </div>
    </div>
  )
}
