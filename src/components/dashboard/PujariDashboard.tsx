"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore, type Booking } from "@/lib/bookings-store"
import { Switch } from "@/components/ui/switch"
import { getMyAvailability, refreshMyAvailability, setMyAvailability } from "@/lib/availability"

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function PujariDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const { bookings, updateBookingStatus, getPendingForPujari, getForPujari } = useBookingsStore()
  const [toast, setToast] = React.useState<string | null>(null)
  const [month, setMonth] = React.useState(() => new Date().getMonth())
  const [year, setYear] = React.useState(() => new Date().getFullYear())
  const [services, setServices] = React.useState<Array<{ id: string; name: string; price: number; bookings: number; rating: number; on: boolean }>>([])
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/services", { credentials: "include", cache: "no-store" }).then(async (r) => r.json()).then((d: { services?: Array<Record<string, unknown>>; ratingAvg?: number }) => {
      if (cancelled || !Array.isArray(d.services)) return
      setServices(d.services.map((x) => ({ id: String(x.id), name: String(x.name || ""), price: Number(x.fixedPrice ?? x.minPrice ?? 0), bookings: Number(x.bookings || 0), rating: Number(d.ratingAvg || 0), on: Boolean(x.isActive) })))
    }).catch(() => null)
    return () => { cancelled = true }
  }, [])

  const displayName = user?.name || "Pujari"
  const myBookings = bookings
  const pending = myBookings.filter((b) => b.status === "pending")
  const earningsThisMonth = myBookings
    .filter((b) => b.status === "accepted" || b.status === "completed")
    .reduce((s, b) => s + b.amount, 0)
  const todayStr = new Date().toISOString().slice(0, 10)
  const ceremoniesToday = myBookings.filter((b) => b.date === todayStr && b.status !== "cancelled").length
  const completedThisMonth = myBookings.filter((b) => b.status === "completed" && b.date.startsWith(todayStr.slice(0, 7))).length

  // Availability (server-backed; survives refresh)
  const [availOnline, setAvailOnline] = React.useState(false)
  React.useEffect(() => {
    let alive = true
    void refreshMyAvailability(user?.id).then((v) => { if (alive) setAvailOnline(v) })
    const onLocal = () => setAvailOnline(getMyAvailability())
    window.addEventListener("pujaquick:availability", onLocal as EventListener)
    return () => {
      alive = false
      window.removeEventListener("pujaquick:availability", onLocal as EventListener)
    }
  }, [user?.id])
  const toggleAvailability = (next: boolean) => {
    setMyAvailability(next)
    setAvailOnline(next)
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const bc = new BroadcastChannel("pujaquick-availability")
        bc.postMessage({ type: "availability", online: next, at: Date.now() })
        bc.close()
      }
    } catch { /* ignore */ }
  }

  React.useEffect(() => {
    const close = () => {
      setToast(null)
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

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const bookedDays = myBookings.filter((b) => b.date && new Date(b.date + "T00:00:00").getMonth() === month && new Date(b.date + "T00:00:00").getFullYear() === year).map((b) => new Date(b.date + "T00:00:00").getDate())
  const today = new Date().getDate()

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
    <div className="max-w-[1400px]">
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Namaste, {displayName} 🙏</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            You have {pending.length} new booking requests and {ceremoniesToday} {ceremoniesToday === 1 ? "ceremony" : "ceremonies"} today.
          </p>
        </div>
        <button
          onClick={() => router.push("/dashboard/pujari/requests")}
          className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold inline-flex items-center gap-2 shadow-lg shadow-primary/25"
        >
          Review requests
          <span className="pill bg-white/20 text-white">{pending.length}</span>
        </button>
      </div>

      {/* Availability toggle (prominent, server-backed) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <span className={`size-3 shrink-0 rounded-full ${availOnline ? "animate-pulse bg-success" : "bg-muted-foreground/40"}`} aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">{availOnline ? "You are available for bookings" : "You are currently unavailable"}</p>
            <p className="text-xs text-muted-foreground">{availOnline ? "Customers can book you instantly right now." : "Turn on to receive booking requests."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">Available for bookings</span>
          <Switch checked={availOnline} onCheckedChange={(v) => toggleAvailability(Boolean(v))} aria-label="Toggle availability" />
        </div>
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        <div className="glass rounded-2xl p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">This month&apos;s earnings</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">₹{earningsThisMonth.toLocaleString("en-IN")}</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center">📈</span>
          </div>
          <p className="text-[11px] font-semibold text-emerald-600 mt-3">{completedThisMonth} completed this month</p>
        </div>
        <div className="glass rounded-2xl p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Trust score</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">96%</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-primary/10 text-primary grid place-items-center">🛡</span>
          </div>
          <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full w-[96%] bg-gradient-to-r from-primary to-secondary rounded-full" />
          </div>
        </div>
        <div className="glass rounded-2xl p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Pending requests</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">{String(pending.length).padStart(2, "0")}</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-warning/10 text-warning grid place-items-center">📩</span>
          </div>
          <p className="text-[11px] text-warning font-semibold mt-3">Respond quickly</p>
        </div>
        <div className="glass rounded-2xl p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Average rating</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">4.9</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-premium/10 text-premium grid place-items-center">⭐</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">From 127 reviews</p>
        </div>
      </section>

      {/* Requests + Earnings */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="card xl:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <div>
              <h2 className="text-[15px] font-bold">Booking requests</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Respond quickly to keep your acceptance rate high</p>
            </div>
            <span className="pill bg-primary/10 text-primary">{pending.length} pending</span>
          </div>
          <div className="divide-y divide-line">
            {pending.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-sm">No pending requests right now.</div>
            )}
            {pending.map((b) => (
              <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary grid place-items-center text-[12px] font-bold shrink-0">
                    {initials(b.customerName)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-foreground">
                      {b.customerName} · {b.ceremony}
                    </p>
                    <p className="text-[11.5px] text-muted-foreground">
                      {b.date} · {b.time || "TBD"} · {b.location || "Home"} · ₹{b.amount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => accept(b)}
                    className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[12.5px] font-semibold"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => decline(b)}
                    className="h-9 px-4 rounded-xl bg-surface border border-line text-[12.5px] font-semibold hover:bg-muted"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold">Earnings</h2>
            <span className="pill bg-emerald-50 text-emerald-600">{myBookings.filter((b) => b.status === "completed").length} completed</span>
          </div>
          <p className="text-[11px] font-semibold text-muted-foreground">Available for payout</p>
          <p className="text-2xl sm:text-[30px] font-extrabold tracking-tight leading-none mt-1">
            ₹{earningsThisMonth.toLocaleString("en-IN")}<span className="text-[14px] text-muted-foreground font-semibold">.00</span>
          </p>
          <div className="h-32 flex items-end gap-1.5 mt-5">
            {[58, 82, 66, 100].map((h, i) => (
              <div
                key={i}
                className="flex-1 bg-gradient-to-t from-primary to-secondary rounded-t-md"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mt-2 font-medium">
            <span>W1</span>
            <span>W2</span>
            <span>W3</span>
            <span>W4</span>
          </div>
          <button onClick={() => { router.push("/dashboard/pujari/payouts") }} className="mt-4 w-full h-10 rounded-xl bg-primary hover:bg-primary-hover text-white text-[12.5px] font-semibold">Request payout</button>
          <p className="text-[10.5px] text-muted-foreground text-center mt-2">Completed/accepted bookings total shown above</p>
        </div>
      </section>

      {/* Calendar + Services */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="glass rounded-2xl p-5 shadow-soft">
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
                className="w-7 h-7 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground"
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
                className="w-7 h-7 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground"
              >
                ›
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
            {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">{calCells}</div>
          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-line text-[10.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-primary" /> Today
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-primary/20" /> Booked
            </span>
          </div>
        </div>

        <div className="card xl:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <div>
              <h2 className="text-[15px] font-bold">Service management</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Control what you offer and at what price</p>
            </div>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground border-y border-line bg-canvas/60">
                  <th className="font-bold px-5 py-2.5">Service</th>
                  <th className="font-bold px-3 py-2.5">Price</th>
                  <th className="font-bold px-3 py-2.5">Bookings</th>
                  <th className="font-bold px-3 py-2.5">Rating</th>
                  <th className="font-bold px-5 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="text-[13px] divide-y divide-line">
                {services.map((s, i) => (
                  <tr key={s.name} className="hover:bg-canvas/60 transition">
                    <td className="px-5 py-3.5 font-semibold text-foreground">{s.name}</td>
                    <td className="px-3 py-3.5">₹{s.price.toLocaleString("en-IN")}</td>
                    <td className="px-3 py-3.5">{s.bookings}</td>
                    <td className="px-3 py-3.5">{s.rating} ★</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={async () => {
                          const svc = services[i]; if (!svc) return
                          const next = !svc.on
                          setServices((prev) => prev.map((x, j) => (j === i ? { ...x, on: next } : x)))
                          const res = await fetch("/api/pujari/services", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id: svc.id, isActive: next }) }).catch(() => null)
                          if (!res || !res.ok) { setServices((prev) => prev.map((x, j) => (j === i ? { ...x, on: svc.on } : x))); setToast("Could not update service. Please try again."); window.setTimeout(() => setToast(null), 3000) }
                        }}
                        className={`w-9 h-5 rounded-full relative transition ${s.on ? "bg-success" : "bg-muted"}`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition ${s.on ? "right-0.5" : "left-0.5"}`}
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

      <p className="text-center text-[11px] text-muted-foreground py-8">© 2026 PujaQuick · Partner portal</p>
    </div>
  )
}
