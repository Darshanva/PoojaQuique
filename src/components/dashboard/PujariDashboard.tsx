"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore, type Booking } from "@/lib/bookings-store"
import { Switch } from "@/components/ui/switch"
import { getMyAvailability, refreshMyAvailability, setMyAvailability } from "@/lib/availability"
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Inbox,
  ShieldCheck,
  Star,
  Wallet,
  Wifi,
  WifiOff,
  X,
} from "lucide-react"

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

interface PujariProfileStats {
  trustScore?: number
  isVerified?: boolean
  ratingAvg?: number
  reviewCount?: number
}

export function PujariDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const { bookings, updateBookingStatus } = useBookingsStore()
  const [toast, setToast] = React.useState<string | null>(null)
  const [month, setMonth] = React.useState(() => new Date().getMonth())
  const [year, setYear] = React.useState(() => new Date().getFullYear())
  const [profile, setProfile] = React.useState<PujariProfileStats | null>(null)
  const [services, setServices] = React.useState<
    Array<{ id: string; name: string; price: number; bookings: number; rating: number; on: boolean }>
  >([])

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/services", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { services?: Array<Record<string, unknown>>; ratingAvg?: number }) => {
        if (cancelled || !Array.isArray(d.services)) return
        setServices(
          d.services.map((x) => ({
            id: String(x.id),
            name: String(x.name || ""),
            price: Number(x.fixedPrice ?? x.minPrice ?? 0),
            bookings: Number(x.bookings || 0),
            rating: Number(d.ratingAvg || 0),
            on: Boolean(x.isActive),
          }))
        )
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [])

  // Real trust score / rating / review count from the signed-in pujari profile
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/profile", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { user?: { pujariProfile?: PujariProfileStats | null } }) => {
        if (!cancelled) setProfile(d.user?.pujariProfile ?? null)
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [])

  const displayName = user?.name || "Pujari"
  const myBookings = bookings
  const pending = myBookings.filter((b) => b.status === "pending")
  const earningsThisMonth = myBookings
    .filter((b) => b.status === "accepted" || b.status === "completed")
    .reduce((s, b) => s + b.amount, 0)
  const todayStr = new Date().toISOString().slice(0, 10)
  // Real month-over-month earnings change for the KPI delta
  const monthKey = todayStr.slice(0, 7)
  const prevMonthKey = (() => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - 1)
    return d.toISOString().slice(0, 7)
  })()
  const sumForMonth = (key: string) =>
    myBookings.filter((b) => (b.status === "accepted" || b.status === "completed") && b.date.startsWith(key)).reduce((s, b) => s + b.amount, 0)
  const prevMonthEarnings = sumForMonth(prevMonthKey)
  const pctChange = prevMonthEarnings > 0 ? Math.round(((sumForMonth(monthKey) - prevMonthEarnings) / prevMonthEarnings) * 1000) / 10 : null
  const earningsDelta = pctChange !== null ? `${pctChange >= 0 ? "+" : ""}${pctChange}%` : null
  const completedThisMonth = myBookings.filter(
    (b) => b.status === "completed" && b.date.startsWith(todayStr.slice(0, 7))
  ).length
  const completedCount = myBookings.filter((b) => b.status === "completed").length

  const trustScore = typeof profile?.trustScore === "number" ? Math.max(0, Math.min(100, profile.trustScore)) : null

  // Weekly earnings for the displayed month, computed from real accepted/completed bookings
  const weekBuckets = React.useMemo(() => {
    const buckets = [0, 0, 0, 0]
    for (const b of myBookings) {
      if (b.status !== "accepted" && b.status !== "completed") continue
      if (!b.date) continue
      const d = new Date(`${b.date}T00:00:00`)
      if (Number.isNaN(d.getTime()) || d.getFullYear() !== year || d.getMonth() !== month) continue
      const idx = Math.min(3, Math.floor((d.getDate() - 1) / 7))
      buckets[idx] += Number(b.amount || 0)
    }
    return buckets
  }, [myBookings, month, year])
  const maxWeekBucket = Math.max(...weekBuckets, 1)
  const monthLabel = new Date(year, month, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" })

  // Availability (server-backed; survives refresh)
  const [availOnline, setAvailOnline] = React.useState(false)
  React.useEffect(() => {
    let alive = true
    void refreshMyAvailability(user?.id).then((v) => {
      if (alive) setAvailOnline(v)
    })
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
    } catch {
      /* ignore */
    }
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
  const bookedDays = myBookings
    .filter(
      (b) =>
        b.date &&
        new Date(b.date + "T00:00:00").getMonth() === month &&
        new Date(b.date + "T00:00:00").getFullYear() === year
    )
    .map((b) => new Date(b.date + "T00:00:00").getDate())
  const now = new Date()
  const today = now.getDate()

  const calCells: React.ReactNode[] = []
  for (let i = 0; i < firstDay; i++) {
    calCells.push(<div key={`e${i}`} className="cal-day off" />)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    let cls = "cal-day"
    const isToday = d === today && month === now.getMonth() && year === now.getFullYear()
    if (isToday) cls += " today"
    else if (bookedDays.includes(d)) cls += " booked"
    calCells.push(
      <div key={d} className={cls}>
        {d}
      </div>
    )
  }

  return (
    <div className="max-w-[1400px]">
      {toast && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-2xl border border-success/25 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          <ShieldCheck className="size-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Reference greeting — plain title on the sunset canvas */}
      <section className="mb-5">
        <h1 className="font-heading text-[30px] font-semibold leading-tight tracking-tight text-foreground sm:text-[36px]">
          Namaste, {displayName.split(" ")[0]} <span className="align-middle text-[26px] sm:text-[30px]">🙏</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Manage your puja services, bookings and earnings
        </p>
      </section>

      {/* Reference KPI row — icon chip left, label / value / sub stacked */}
      <section className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-terracotta shrink-0">
              <Wallet className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#292524]">Earnings (This Month)</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-[#292524] sm:text-[30px]">
                ₹{earningsThisMonth.toLocaleString("en-IN")}
              </p>
              {earningsDelta ? (
                <p
                  className={`mt-2 flex items-center gap-1 text-[11.5px] font-bold ${earningsDelta.startsWith("-") ? "text-danger" : "text-success"}`}
                >
                  {earningsDelta.startsWith("-") ? (
                    <ArrowDownRight className="size-3.5" />
                  ) : (
                    <ArrowUpRight className="size-3.5" />
                  )}
                  {earningsDelta}
                </p>
              ) : (
                <p className="mt-2 truncate text-[11.5px] text-[#74665C]">
                  {completedThisMonth} completed this month
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-gold shrink-0">
              <Inbox className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#292524]">Booking Requests</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-[#292524] sm:text-[30px]">
                {String(pending.length).padStart(2, "0")}
              </p>
              <p className="mt-2 truncate text-[11.5px] font-semibold text-[#74665C]">
                {pending.length > 0 ? "New requests" : "You're all caught up"}
              </p>
            </div>
          </div>
        </div>

        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-peach shrink-0">
              <Check className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#292524]">Completed Pujas</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-[#292524] sm:text-[30px]">
                {completedThisMonth}
              </p>
              <p className="mt-2 truncate text-[11.5px] text-[#74665C]">This month</p>
            </div>
          </div>
        </div>

        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-olive shrink-0">
              <ShieldCheck className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#292524]">Trust Score</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-[#292524] sm:text-[30px]">
                {trustScore !== null ? `${trustScore}%` : "—"}
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#EBD6C4]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-[#687A42]"
                  style={{ width: `${trustScore ?? 0}%` }}
                />
              </div>
              <p className="mt-1.5 truncate text-[11px] text-[#74665C]">
                {profile ? (profile.isVerified ? "Verified profile" : "Verification under review") : "Loading profile…"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Requests + Earnings */}
      <section className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5">
            <div>
              <h2 className="font-heading text-[19px] font-semibold text-foreground">Booking requests</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Respond quickly to keep your acceptance rate high
              </p>
            </div>
            <span className="pill bg-premium/10 text-premium">{pending.length} pending</span>
          </div>
          <div className="divide-y divide-border/70">
            {pending.length === 0 && (
              <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <Inbox className="size-5" />
                </span>
                <p className="mt-3 font-heading text-lg font-semibold text-foreground">No pending requests right now</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  New booking requests from devotees will appear here.
                </p>
              </div>
            )}
            {pending.map((b) => (
              <div key={b.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-premium/10 text-[12px] font-bold text-premium">
                    {initials(b.customerName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-foreground">
                      {b.customerName} · {b.ceremony}
                    </p>
                    <p className="truncate text-[11.5px] text-muted-foreground">
                      {b.date} · {b.time || "TBD"} · {b.location || "Home"} · ₹{b.amount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => accept(b)}
                    className="btn-terracotta inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-[12.5px] font-semibold"
                  >
                    <Check className="size-3.5" />
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => decline(b)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-[12.5px] font-semibold text-foreground transition hover:bg-muted"
                  >
                    <X className="size-3.5" />
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-heading text-[19px] font-semibold text-foreground">Earnings</h2>
            <span className="pill bg-success/10 text-success">{completedCount} completed</span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Accepted &amp; completed · {monthLabel}
          </p>
          <p className="mt-1.5 font-heading text-[30px] font-semibold leading-none tracking-tight text-foreground">
            ₹{earningsThisMonth.toLocaleString("en-IN")}
            <span className="text-[14px] font-medium text-muted-foreground">.00</span>
          </p>
          <div className="mt-5 flex h-32 items-end gap-2" role="img" aria-label={`Weekly earnings for ${monthLabel}`}>
            {weekBuckets.map((v, i) => {
              const height = v > 0 ? Math.max(12, Math.round((v / maxWeekBucket) * 100)) : 6
              return (
                <div
                  key={i}
                  title={`Week ${i + 1}: ₹${v.toLocaleString("en-IN")}`}
                  className={`flex-1 rounded-t-lg transition-all duration-300 ${
                    v > 0
                      ? "bg-gradient-to-t from-premium via-[#D08A5F] to-champagne shadow-[0_-6px_16px_-8px_rgba(201,120,88,0.6)]"
                      : "bg-muted-foreground/15"
                  }`}
                  style={{ height: `${height}%` }}
                />
              )
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>W1</span>
            <span>W2</span>
            <span>W3</span>
            <span>W4</span>
          </div>
          <div className="mt-2 space-y-1 text-[10.5px] text-muted-foreground">
            <p className="flex justify-between gap-2">
              <span>Week 1</span>
              <span className="font-semibold text-foreground">₹{weekBuckets[0].toLocaleString("en-IN")}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span>Week 2</span>
              <span className="font-semibold text-foreground">₹{weekBuckets[1].toLocaleString("en-IN")}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span>Week 3</span>
              <span className="font-semibold text-foreground">₹{weekBuckets[2].toLocaleString("en-IN")}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span>Week 4</span>
              <span className="font-semibold text-foreground">₹{weekBuckets[3].toLocaleString("en-IN")}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              router.push("/dashboard/pujari/payouts")
            }}
            className="btn-terracotta mt-4 h-11 w-full rounded-xl text-[12.5px] font-semibold"
          >
            Request payout
          </button>
          <p className="mt-2 text-center text-[10.5px] text-muted-foreground">
            Weekly totals from accepted and completed bookings
          </p>
        </div>
      </section>

      {/* Calendar + Services */}
      <section className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-heading text-[19px] font-semibold text-foreground">Calendar</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (month === 0) {
                    setMonth(11)
                    setYear((y) => y - 1)
                  } else setMonth((m) => m - 1)
                }}
                className="grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Previous month"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="px-1.5 text-[12.5px] font-semibold text-foreground">
                {new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (month === 11) {
                    setMonth(0)
                    setYear((y) => y + 1)
                  } else setMonth((m) => m + 1)
                }}
                className="grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Next month"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
          {/* Availability toggle — reference "My Availability" control */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface/70 px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-xl ${
                  availOnline ? "bg-[#E6F1E4] text-success" : "bg-muted text-muted-foreground"
                }`}
              >
                {availOnline ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
                  Available for Bookings
                  {availOnline ? (
                    <span className="pill bg-success/10 text-success !py-0.5 !text-[10px]">
                      <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-current" />
                      Live
                    </span>
                  ) : null}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {availOnline ? "Customers can book you instantly right now." : "Turn on to receive booking requests."}
                </p>
              </div>
            </div>
            <Switch
              checked={availOnline}
              onCheckedChange={(v) => toggleAvailability(Boolean(v))}
              aria-label="Toggle availability"
            />
          </div>
          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <span key={`${d}${i}`}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">{calCells}</div>
          <div className="mt-4 flex items-center gap-4 border-t border-border/70 pt-3 text-[10.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded bg-gradient-to-br from-premium to-[#A35033]" /> Today
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded bg-[#F7C7A6]" /> Booked
            </span>
          </div>
        </div>

        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5">
            <div>
              <h2 className="font-heading text-[19px] font-semibold text-foreground">Service management</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Control what you offer and at what price</p>
            </div>
            <span className="pill bg-primary/10 text-primary">{services.length} services</span>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table">
            <table className="data-table w-full text-left">
              <thead>
                <tr>
                  <th className="px-5">Service</th>
                  <th>Price</th>
                  <th>Bookings</th>
                  <th>Rating</th>
                  <th className="px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="text-[13px]">
                {services.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center">
                      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
                        <CalendarDays className="size-5" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-foreground">No services listed yet</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Services you add to your profile will appear here.
                      </p>
                    </td>
                  </tr>
                )}
                {services.map((s, i) => (
                  <tr key={s.name}>
                    <td className="px-5 py-3.5 font-semibold text-foreground">{s.name}</td>
                    <td className="px-3 py-3.5 text-foreground">₹{s.price.toLocaleString("en-IN")}</td>
                    <td className="px-3 py-3.5 text-foreground">{s.bookings}</td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                        <Star className="size-3.5 fill-champagne text-warning" />
                        {s.rating}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={s.on}
                        aria-label={`Toggle ${s.name}`}
                        onClick={async () => {
                          const svc = services[i]
                          if (!svc) return
                          const next = !svc.on
                          setServices((prev) => prev.map((x, j) => (j === i ? { ...x, on: next } : x)))
                          const res = await fetch("/api/pujari/services", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            credentials: "include",
                            body: JSON.stringify({ id: svc.id, isActive: next }),
                          }).catch(() => null)
                          if (!res || !res.ok) {
                            setServices((prev) => prev.map((x, j) => (j === i ? { ...x, on: svc.on } : x)))
                            setToast("Could not update service. Please try again.")
                            window.setTimeout(() => setToast(null), 3000)
                          }
                        }}
                        className={`relative h-6 w-11 rounded-full transition-colors ${s.on ? "bg-success" : "bg-muted-foreground/25"}`}
                      >
                        <span
                          className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all ${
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

      <p className="py-8 text-center text-[11px] text-muted-foreground">© 2026 PujaQuick · Partner portal</p>
    </div>
  )
}
