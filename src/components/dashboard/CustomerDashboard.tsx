"use client"

import * as React from "react"
import Link from "next/link"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore } from "@/lib/bookings-store"

const CEREMONIES = [
  "Satyanarayan Puja",
  "Lakshmi Puja",
  "Ganesh Chaturthi",
  "Griha Pravesh",
  "Durga Puja",
  "Navgraha Shanti",
]

const PUJARIS = [
  { id: "any", name: "Any available" },
  { id: "pujari_ss", name: "Shri Sharma Ji · 4.9★" },
  { id: "pujari_sv", name: "Shri Verma Ji · 4.8★" },
  { id: "pujari_sp", name: "Shri Patel Ji · 4.9★" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function statusPill(status: string) {
  const map: Record<string, string> = {
    accepted: "bg-emerald-50 text-emerald-600",
    pending: "bg-amber-50 text-amber-600",
    ongoing: "bg-primary/10 text-primary",
    completed: "bg-slate-100 text-slate-500",
    cancelled: "bg-rose-50 text-rose-600",
  }
  const label: Record<string, string> = {
    accepted: "Confirmed",
    pending: "Pending",
    ongoing: "Ongoing",
    completed: "Completed",
    cancelled: "Cancelled",
  }
  return (
    <span className={`pill ${map[status] || "bg-slate-100 text-slate-500"}`}>
      {label[status] || status}
    </span>
  )
}

export function CustomerDashboard() {
  const { user, logout } = useAuth()
  const { bookings, createBooking, getForCustomer } = useBookingsStore()
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [profileOpen, setProfileOpen] = React.useState(false)
  const [tab, setTab] = React.useState<"upcoming" | "history">("upcoming")
  const [search, setSearch] = React.useState("")
  const [activeSection, setActiveSection] = React.useState("overview")
  const [walletBalance, setWalletBalance] = React.useState(2500)
  const [toast, setToast] = React.useState<string | null>(null)

  // Quick booking form
  const [ceremony, setCeremony] = React.useState(CEREMONIES[0])
  const [pujari, setPujari] = React.useState(PUJARIS[0].id)
  const [dateTime, setDateTime] = React.useState("2026-12-05T18:00")
  const [family, setFamily] = React.useState("Self")
  const [banner, setBanner] = React.useState<string | null>(null)

  const displayName = user?.name || "Devotee"
  const myBookings = getForCustomer(displayName).length
    ? getForCustomer(displayName)
    : bookings.filter((b) => b.customerName === "Darshan Patel")

  const upcoming = myBookings.filter((b) =>
    ["pending", "accepted", "ongoing"].includes(b.status)
  )
  const history = myBookings.filter((b) =>
    ["completed", "cancelled"].includes(b.status)
  )
  const shown = (tab === "upcoming" ? upcoming : history).filter((b) =>
    b.ceremony.toLowerCase().includes(search.toLowerCase()) ||
    b.pujari.toLowerCase().includes(search.toLowerCase())
  )

  React.useEffect(() => {
    const close = () => {
      setNotifOpen(false)
      setProfileOpen(false)
    }
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3000)
  }

  const handleQuickBook = () => {
    const [date, timeRaw] = dateTime.split("T")
    const time = timeRaw
      ? new Date(`1970-01-01T${timeRaw}`).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })
      : undefined
    const pujariMeta = PUJARIS.find((p) => p.id === pujari) || PUJARIS[0]
    createBooking({
      ceremony,
      date,
      time,
      pujari: pujariMeta.name.replace(/ ·.*/, ""),
      pujariId: pujariMeta.id === "any" ? "pujari_any" : pujariMeta.id,
      customerName: displayName,
      customerId: user?.id,
      amount: 3500,
      location: family,
    })
    setBanner("Booking request submitted! The pujari will respond shortly.")
    window.setTimeout(() => setBanner(null), 4000)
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
          letter-spacing: 0.02em;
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
            <p className="text-[11px] text-[#64748b] mt-0.5">Devotee portal</p>
          </div>
        </div>

        <div className="px-3">
          <div className="relative">
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 border border-[#e6eaf2] text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5847d6]/20"
            />
          </div>
        </div>

        <nav className="px-3 mt-5 space-y-1 overflow-y-auto flex-1 pb-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400 mb-2">Menu</p>
          <button onClick={() => setActiveSection("overview")} className={`navlink w-full text-left ${activeSection === "overview" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="2" />
              <rect x="14" y="3" width="7" height="7" rx="2" />
              <rect x="3" y="14" width="7" height="7" rx="2" />
              <rect x="14" y="14" width="7" height="7" rx="2" />
            </svg>
            Overview
          </button>
          <button onClick={() => setActiveSection("bookings")} className={`navlink w-full text-left ${activeSection === "bookings" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M8 3v4M16 3v4M3 11h18" />
            </svg>
            My bookings
            <span className="ml-auto pill bg-[#5847d6]/10 text-[#5847d6]">{upcoming.length}</span>
          </button>
          <button onClick={() => setActiveSection("quick")} className={`navlink w-full text-left ${activeSection === "quick" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Quick booking
          </button>
          <button onClick={() => setActiveSection("wallet")} className={`navlink w-full text-left ${activeSection === "wallet" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <rect x="3" y="6" width="18" height="13" rx="3" />
              <path d="M3 10h18" />
              <circle cx="17" cy="15" r="1.4" />
            </svg>
            Wallet
          </button>
          <button onClick={() => setActiveSection("wishlist")} className={`navlink w-full text-left ${activeSection === "wishlist" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z" />
            </svg>
            Wishlist
          </button>
          <button onClick={() => setActiveSection("family")} className={`navlink w-full text-left ${activeSection === "family" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <circle cx="9" cy="8" r="3" />
              <path d="M3 20a6 6 0 0112 0" />
              <circle cx="17" cy="9" r="2.4" />
              <path d="M15.5 14.6A4.5 4.5 0 0121 19" />
            </svg>
            Family profiles
          </button>

          <p className="px-3 pt-5 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400 mb-2">Account</p>
          <button onClick={() => setActiveSection("reviews")} className={`navlink w-full text-left ${activeSection === "reviews" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M12 3l2.8 5.9 6.2.9-4.5 4.4 1 6.4L12 17.6 6.5 20.6l1-6.4L3 9.8l6.2-.9z" />
            </svg>
            My reviews
          </button>
          <button onClick={() => setActiveSection("loyalty")} className={`navlink w-full text-left ${activeSection === "loyalty" ? "active" : ""}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <circle cx="12" cy="9" r="5" />
              <path d="M8.5 13.5L7 22l5-3 5 3-1.5-8.5" />
            </svg>
            Loyalty points
          </button>
          <button onClick={logout} className="navlink w-full text-left text-rose-600 hover:bg-rose-50">
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            Sign out
          </button>
        </nav>

        <div className="p-3 border-t border-[#e6eaf2]">
          <div className="rounded-xl bg-gradient-to-br from-[#5847d6] to-[#7c3aed] p-4 text-white relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-white/10" />
            <p className="text-[13px] font-semibold">Gold member</p>
            <p className="text-[11px] text-white/70 mt-0.5">550 pts to Platinum</p>
            <div className="h-1.5 bg-white/20 rounded-full mt-3 overflow-hidden">
              <div className="h-full w-[45%] bg-white rounded-full" />
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 ml-[248px] min-w-0">
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-[#e6eaf2]">
          <div className="h-16 px-6 lg:px-8 flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[13px] text-[#64748b]">
              <span>Home</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <span className="text-[#0f172a] font-semibold">Overview</span>
            </div>
            <div className="flex-1" />
            <div className="hidden sm:block relative w-56 lg:w-72">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bookings, pujaris…"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 border border-[#e6eaf2] text-sm focus:outline-none focus:ring-2 focus:ring-[#5847d6]/20"
              />
            </div>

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
                  <div className="px-4 py-3 border-b border-[#e6eaf2] flex items-center justify-between">
                    <p className="text-sm font-semibold">Notifications</p>
                    <span className="pill bg-[#ec4899]/10 text-[#ec4899]">3 new</span>
                  </div>
                  <div className="divide-y divide-[#e6eaf2]">
                    <div className="flex gap-3 p-4 hover:bg-slate-50">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center shrink-0">✓</div>
                      <div>
                        <p className="text-[13px] font-semibold">Booking confirmed</p>
                        <p className="text-xs text-[#64748b] mt-0.5">Satyanarayan Puja · 5 Dec</p>
                      </div>
                    </div>
                    <div className="flex gap-3 p-4 hover:bg-slate-50">
                      <div className="w-8 h-8 rounded-lg bg-violet-50 text-[#5847d6] grid place-items-center shrink-0">⏱</div>
                      <div>
                        <p className="text-[13px] font-semibold">Pujari assigned</p>
                        <p className="text-xs text-[#64748b] mt-0.5">Shri Sharma Ji accepted</p>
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
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5847d6] to-[#06b6d4] grid place-items-center text-white text-[13px] font-bold">
                  {initials(displayName)}
                </span>
                <span className="hidden lg:block text-left leading-tight">
                  <span className="block text-[13px] font-semibold">{displayName}</span>
                  <span className="block text-[11px] text-[#64748b]">Gold member</span>
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#e6eaf2] shadow-2xl py-1.5 z-50">
                  <div className="px-4 py-3 border-b border-[#e6eaf2]">
                    <p className="text-sm font-semibold">{displayName}</p>
                    <p className="text-xs text-[#64748b]">{user?.email}</p>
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
          {banner && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {banner}
            </div>
          )}
          {toast && (
            <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800">
              {toast}
            </div>
          )}
          {activeSection !== "overview" && (
            <div className="mb-6">
              <button onClick={() => setActiveSection("overview")} className="text-sm text-[#5847d6] font-semibold mb-4">← Back to Overview</button>
              <h1 className="text-[24px] font-extrabold tracking-tight capitalize">{activeSection.replace("-", " ")}</h1>
            </div>
          )}
          {activeSection === "overview" && (
          <>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <h1 className="text-[26px] font-extrabold tracking-tight">Namaste, {displayName.split(" ")[0]} 🙏</h1>
              <p className="text-[13px] text-[#64748b] mt-1">Here&apos;s what&apos;s happening with your puja bookings this week.</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setActiveSection("quick")}
                className="h-10 px-4 rounded-lg bg-[#5847d6] hover:bg-[#463aae] text-white text-[13px] font-semibold inline-flex items-center gap-2 shadow-lg shadow-[#5847d6]/25"
              >
                + Book a puja
              </button>
            </div>
          </div>

          {/* KPIs */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Upcoming bookings</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">{String(upcoming.length).padStart(2, "0")}</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#5847d6]/10 text-[#5847d6] grid place-items-center">📅</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className="pill bg-emerald-50 text-emerald-600">Next: 5 Dec</span>
                <span className="text-[11px] text-slate-400">Satyanarayan Puja</span>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Wallet balance</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">₹2,500</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#06b6d4]/10 text-[#06b6d4] grid place-items-center">💳</span>
              </div>
              <div className="flex items-center gap-1.5 mt-3">
                <span className="text-[11px] font-semibold text-emerald-600">₹1,200</span>
                <span className="text-[11px] text-slate-400">added this week</span>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Loyalty points</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">450</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#ec4899]/10 text-[#ec4899] grid place-items-center">⭐</span>
              </div>
              <div className="mt-3">
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full w-[45%] rounded-full bg-gradient-to-r from-[#ec4899] to-[#5847d6]" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">550 pts to Platinum</p>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">Wishlist</p>
                  <p className="text-[28px] font-extrabold tracking-tight mt-1.5">05</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-[#f97316]/10 text-[#f97316] grid place-items-center">♥</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-[11px] text-slate-400">3 saved services</span>
              </div>
            </div>
          </section>

          {/* Bookings + Wallet */}
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
            <div className="card xl:col-span-2" id="bookings">
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div>
                  <h2 className="text-[15px] font-bold">Upcoming bookings</h2>
                  <p className="text-xs text-[#64748b] mt-0.5">Your next scheduled ceremonies</p>
                </div>
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 text-[11px] font-semibold">
                  <button
                    onClick={() => setTab("upcoming")}
                    className={`px-3 py-1.5 rounded-md ${tab === "upcoming" ? "bg-white shadow-sm text-[#0f172a]" : "text-[#64748b]"}`}
                  >
                    Upcoming
                  </button>
                  <button
                    onClick={() => setTab("history")}
                    className={`px-3 py-1.5 rounded-md ${tab === "history" ? "bg-white shadow-sm text-[#0f172a]" : "text-[#64748b]"}`}
                  >
                    History
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-[.1em] text-slate-400 border-y border-[#e6eaf2] bg-slate-50/60">
                      <th className="font-bold px-5 py-2.5">Ceremony</th>
                      <th className="font-bold px-3 py-2.5">Date</th>
                      <th className="font-bold px-3 py-2.5">Pujari</th>
                      <th className="font-bold px-3 py-2.5">Amount</th>
                      <th className="font-bold px-3 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px] divide-y divide-[#e6eaf2]">
                    {shown.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-[#64748b]">
                          No bookings yet. Use Quick booking below.
                        </td>
                      </tr>
                    )}
                    {shown.map((b) => (
                      <tr key={b.id} className="rowhover transition">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#5847d6]/10 text-[#5847d6] grid place-items-center text-[10px] font-bold">
                              {b.ceremony.slice(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <p className="font-semibold">{b.ceremony}</p>
                              <p className="text-[11px] text-[#64748b]">{b.location || "—"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="font-medium">{b.date}</p>
                          <p className="text-[11px] text-[#64748b]">{b.time || ""}</p>
                        </td>
                        <td className="px-3 py-3.5">{b.pujari}</td>
                        <td className="px-3 py-3.5 font-semibold">₹{b.amount.toLocaleString("en-IN")}</td>
                        <td className="px-3 py-3.5">{statusPill(b.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card p-5" id="wallet">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-bold">Wallet</h2>
                <span className="pill bg-[#06b6d4]/10 text-[#06b6d4]">Active</span>
              </div>
              <p className="text-[11px] font-semibold text-[#64748b]">Available balance</p>
              <p className="text-[34px] font-extrabold tracking-tight leading-none mt-1">
                ₹{walletBalance.toLocaleString("en-IN")}<span className="text-[15px] text-[#64748b] font-semibold">.00</span>
              </p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button onClick={() => { setWalletBalance(b => b + 500); showToast("₹500 added to wallet"); }} className="h-9 rounded-lg bg-[#5847d6] text-white text-[12px] font-semibold hover:bg-[#463aae]">
                  Add money
                </button>
                <button onClick={() => { if (walletBalance >= 200) { setWalletBalance(b => b - 200); showToast("₹200 withdrawn"); } else showToast("Insufficient balance"); }} className="h-9 rounded-lg bg-white border border-[#e6eaf2] text-[12px] font-semibold hover:bg-slate-50">
                  Withdraw
                </button>
              </div>
              <div className="mt-5 pt-4 border-t border-[#e6eaf2]">
                <p className="text-[11px] font-bold uppercase tracking-[.1em] text-slate-400 mb-3">Recent transactions</p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center text-xs">↑</span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold truncate">Wallet top-up</p>
                      <p className="text-[11px] text-[#64748b]">28 Nov · UPI</p>
                    </div>
                    <p className="ml-auto text-[12.5px] font-bold text-emerald-600">+₹1,200</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 grid place-items-center text-xs">↓</span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold truncate">Satyanarayan Puja</p>
                      <p className="text-[11px] text-[#64748b]">24 Nov · Booking</p>
                    </div>
                    <p className="ml-auto text-[12.5px] font-bold">−₹850</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick booking */}
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
            <div className="card p-5 xl:col-span-2" id="quick">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-[15px] font-bold">Quick booking</h2>
                  <p className="text-xs text-[#64748b] mt-0.5">Book a ceremony in under a minute</p>
                </div>
                <span className="pill bg-[#5847d6]/10 text-[#5847d6]">Fast track</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#64748b]">Ceremony</span>
                  <select
                    value={ceremony}
                    onChange={(e) => setCeremony(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#e6eaf2] bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5847d6]/20"
                  >
                    {CEREMONIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#64748b]">Preferred pujari</span>
                  <select
                    value={pujari}
                    onChange={(e) => setPujari(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#e6eaf2] bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5847d6]/20"
                  >
                    {PUJARIS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#64748b]">Date & time</span>
                  <input
                    type="datetime-local"
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#e6eaf2] bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5847d6]/20"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#64748b]">Family profile</span>
                  <select
                    value={family}
                    onChange={(e) => setFamily(e.target.value)}
                    className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#e6eaf2] bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5847d6]/20"
                  >
                    <option>Self — {displayName}</option>
                    <option>Mother</option>
                    <option>Father</option>
                    <option>Sister</option>
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <button
                  onClick={handleQuickBook}
                  className="h-10 px-5 rounded-lg bg-[#5847d6] hover:bg-[#463aae] text-white text-[13px] font-semibold shadow-lg shadow-[#5847d6]/20"
                >
                  Confirm booking · ₹3,500
                </button>
                <span className="text-[11px] text-[#64748b] ml-auto flex items-center gap-1.5">
                  Free reschedule up to 24h
                </span>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-bold">Activity</h2>
                <span className="text-[11px] text-[#64748b]">Live</span>
              </div>
              <ol className="relative border-l border-[#e6eaf2] ml-1.5 space-y-4">
                {upcoming.slice(0, 4).map((b, i) => (
                  <li key={b.id} className="pl-4 relative">
                    <span
                      className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full ${
                        i === 0 ? "bg-emerald-500" : "bg-[#5847d6]"
                      } ring-4 ring-emerald-50`}
                    />
                    <p className="text-[12.5px] font-semibold">
                      {b.status === "accepted" ? "Booking confirmed" : "Request pending"}
                    </p>
                    <p className="text-[11px] text-[#64748b]">
                      {b.ceremony} · {b.date}
                    </p>
                  </li>
                ))}
                {upcoming.length === 0 && (
                  <li className="pl-4 text-[12px] text-[#64748b]">No recent activity</li>
                )}
              </ol>
            </div>
          </section>

          <p className="text-center text-[11px] text-slate-400 py-8">
            © 2026 PujaQuick · Sacred services, thoughtfully delivered.
          </p>
          </>
          )}

          {activeSection === "bookings" && (
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4">All Bookings</h2>
              {shown.length === 0 ? <p className="text-sm text-slate-500">No bookings yet.</p> : shown.map(b => (
                <div key={b.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="font-semibold">{b.ceremony}</p>
                    <p className="text-xs text-slate-500">{b.date} · {b.time} · {b.pujari}</p>
                  </div>
                  {statusPill(b.status)}
                </div>
              ))}
            </div>
          )}

          {activeSection === "quick" && (
            <div className="card p-6 max-w-lg">
              <h2 className="text-lg font-bold mb-4">Quick Booking</h2>
              <p className="text-sm text-slate-500 mb-4">Book a ceremony in under a minute.</p>
              <button onClick={handleQuickBook} className="h-11 px-6 rounded-lg bg-[#5847d6] text-white font-semibold">Confirm booking · ₹3,500</button>
            </div>
          )}

          {activeSection === "wallet" && (
            <div className="card p-6 max-w-md">
              <h2 className="text-lg font-bold mb-2">Wallet</h2>
              <p className="text-3xl font-extrabold mb-6">₹{walletBalance.toLocaleString("en-IN")}</p>
              <div className="flex gap-3">
                <button onClick={() => { setWalletBalance(b => b + 500); showToast("₹500 added to wallet"); }} className="h-10 px-5 rounded-lg bg-[#5847d6] text-white text-sm font-semibold">Add money</button>
                <button onClick={() => { if (walletBalance >= 200) { setWalletBalance(b => b - 200); showToast("₹200 withdrawn"); } else showToast("Insufficient balance"); }} className="h-10 px-5 rounded-lg border border-slate-300 text-sm font-semibold">Withdraw</button>
              </div>
            </div>
          )}

          {activeSection === "wishlist" && (
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4">Wishlist</h2>
              <div className="space-y-3">
                {["Ganesh Puja", "Lakshmi Puja", "Wedding Ceremony", "Griha Pravesh", "Navagraha Shanti"].map(s => (
                  <div key={s} className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span>{s}</span>
                    <button onClick={() => showToast(`${s} removed from wishlist`)} className="text-xs text-rose-600">Remove</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "family" && (
            <div className="card p-6 max-w-lg">
              <h2 className="text-lg font-bold mb-4">Family Profiles</h2>
              <div className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="font-semibold">Self — {displayName}</p><p className="text-xs text-slate-500">Primary</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="font-semibold">Family Member</p><p className="text-xs text-slate-500">Added</p></div>
              </div>
              <button onClick={() => showToast("Family profile form opened")} className="mt-4 h-10 px-4 rounded-lg bg-[#5847d6] text-white text-sm font-semibold">+ Add family member</button>
            </div>
          )}

          {activeSection === "reviews" && (
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4">My Reviews</h2>
              <p className="text-sm text-slate-500">You haven't left any reviews yet. After a completed ceremony you can rate your Pujari.</p>
              <button onClick={() => showToast("Review form will appear after ceremony completion")} className="mt-4 h-10 px-4 rounded-lg border border-slate-300 text-sm font-semibold">Write a review</button>
            </div>
          )}

          {activeSection === "loyalty" && (
            <div className="card p-6 max-w-md">
              <h2 className="text-lg font-bold mb-2">Loyalty Points</h2>
              <p className="text-3xl font-extrabold text-[#5847d6] mb-2">450</p>
              <p className="text-sm text-slate-500 mb-4">550 points to Platinum tier</p>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full w-[45%] bg-[#5847d6]" /></div>
              <button onClick={() => showToast("Points redeemed! ₹100 wallet credit added")} className="mt-5 h-10 px-4 rounded-lg bg-[#5847d6] text-white text-sm font-semibold">Redeem 100 pts</button>
            </div>
          )}

        </main>
      </div>
    </div>
  )
}
