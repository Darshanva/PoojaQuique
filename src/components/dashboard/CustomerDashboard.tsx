"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore } from "@/lib/bookings-store"
import { useWalletStore } from "@/lib/wallet-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  Heart,
  MessageSquare,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react"

function statusPill(status: string) {
  const map: Record<string, string> = {
    accepted: "bg-success/10 text-success",
    pending: "bg-warning/10 text-warning",
    ongoing: "bg-premium/10 text-premium",
    completed: "bg-primary/10 text-primary",
    cancelled: "bg-danger/10 text-danger",
  }
  const label: Record<string, string> = {
    accepted: "Confirmed",
    pending: "Pending",
    ongoing: "Ongoing",
    completed: "Completed",
    cancelled: "Cancelled",
  }
  return (
    <span className={`pill ${map[status] || "bg-muted text-muted-foreground"}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label[status] || status}
    </span>
  )
}

const CEREMONY_TINTS = [
  "bg-premium/10 text-premium",
  "bg-champagne/25 text-warning",
  "bg-primary/10 text-primary",
  "bg-premium/10 text-premium",
]

export function CustomerDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const { bookings, createBooking } = useBookingsStore()
  const [tab, setTab] = React.useState<"upcoming" | "history">("upcoming")
  const walletBalance = useWalletStore((s) => s.balance)
  const addFunds = useWalletStore((s) => s.addFunds)
  const withdrawFunds = useWalletStore((s) => s.withdraw)
  const walletTx = useWalletStore((s) => s.transactions)
  const [weekAgo] = React.useState(() => new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10))
  const wishlistCount = useWishlistStore((s) => s.items.length)
  const [toast, setToast] = React.useState<string | null>(null)

  const [serviceOpts, setServiceOpts] = React.useState<Array<{ name: string; price: number }>>([])
  const [pujariOpts, setPujariOpts] = React.useState<Array<{ id: string; name: string }>>([{ id: "any", name: "Any available" }])
  const [ceremony, setCeremony] = React.useState("")
  const [pujari, setPujari] = React.useState("any")
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/services", { cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { services?: Array<{ name: string; basePrice?: number }> }) => {
        if (cancelled || !Array.isArray(d.services)) return
        const opts = d.services.map((x) => ({ name: x.name, price: Number(x.basePrice || 0) }))
        setServiceOpts(opts)
        if (opts[0]) setCeremony((prev) => prev || opts[0].name)
      })
      .catch(() => null)
    fetch("/api/pujari/availability", { cache: "no-store", credentials: "include" })
      .then(async (r) => r.json())
      .then((d: { availability?: Array<{ id: string; name?: string }> }) => {
        if (cancelled || !Array.isArray(d.availability)) return
        setPujariOpts([
          { id: "any", name: "Any available" },
          ...d.availability.map((p) => ({ id: p.id, name: p.name || "Pujari" })),
        ])
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [])
  const [dateTime, setDateTime] = React.useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(18, 0, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [family, setFamily] = React.useState("Self")
  const [familyOpts, setFamilyOpts] = React.useState<string[]>([])
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/family", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { members?: Array<{ name?: string }> }) => {
        if (!cancelled && Array.isArray(d.members)) {
          setFamilyOpts(d.members.map((m) => String(m.name || "")).filter(Boolean))
        }
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [])
  const [banner, setBanner] = React.useState<string | null>(null)

  const displayName = user?.name || "Devotee"
  const myBookings = bookings.filter((b) => !user?.id || b.customerId === user.id || b.customerName === displayName)
  const upcoming = myBookings.filter((b) => ["pending", "accepted", "ongoing"].includes(b.status))
  const history = myBookings.filter((b) => ["completed", "cancelled"].includes(b.status))
  const shown = tab === "upcoming" ? upcoming : history
  const completedCount = myBookings.filter((b) => b.status === "completed").length
  const loyaltyPoints = completedCount * 100
  const walletAddedThisWeek = walletTx
    .filter((t) => t.type === "credit" && t.date >= weekAgo)
    .reduce((s, t) => s + Number(t.amount || 0), 0)
  const selectedPrice = serviceOpts.find((s) => s.name === ceremony)?.price || 0

  React.useEffect(() => {
    const close = () => {
      setToast(null)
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
    const pujariMeta = pujariOpts.find((p) => p.id === pujari) || pujariOpts[0] || { id: "any", name: "Any available" }
    createBooking({
      ceremony,
      date,
      time,
      pujari: pujariMeta.name.replace(/ ·.*/, ""),
      pujariId: pujariMeta.id === "any" ? "" : pujariMeta.id,
      customerName: displayName,
      customerId: user?.id,
      amount: selectedPrice,
      location: family,
    })
    setBanner("Booking request submitted! The pujari will respond shortly.")
    window.setTimeout(() => setBanner(null), 4000)
  }

  const routerPushQuickBooking = () => {
    router.push("/booking")
  }

  const tabClass = (active: boolean) =>
    `rounded-lg px-3.5 py-1.5 text-[11.5px] font-semibold transition-all ${
      active
        ? "bg-gradient-to-r from-[#F5D7BA] to-[#FFB16E] text-[#25351F] shadow-[0_6px_14px_-8px_rgba(120,70,40,0.6)]"
        : "text-muted-foreground hover:text-foreground"
    }`

  return (
    <div className="max-w-[1400px]">
      {banner && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-2xl border border-success/25 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          {banner}
        </div>
      )}
      {toast && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-2xl border border-champagne/50 bg-warning/10 px-4 py-3 text-sm font-medium text-foreground"
        >
          <Sparkles className="size-4 shrink-0 text-warning" />
          {toast}
        </div>
      )}

      {/* Reference greeting — plain title on the sunset canvas */}
      <section className="mb-5">
        <h1 className="font-heading text-[30px] font-semibold leading-tight tracking-tight text-foreground sm:text-[36px]">
          Namaste, {displayName.split(" ")[0]} <span className="align-middle text-[26px] sm:text-[30px]">🙏</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Book verified Pujaris for all your sacred ceremonies
        </p>
      </section>

      {/* Reference KPI row — icon chip left, label / value / sub stacked */}
      <section className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-terracotta shrink-0">
              <CalendarDays className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink">Upcoming Bookings</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-ink sm:text-[30px]">
                {String(upcoming.length).padStart(2, "0")}
              </p>
              <p className="mt-2 truncate text-[11.5px] text-mute">
                {upcoming[0] ? (
                  <>
                    <span className="font-bold text-success">Next:</span> {upcoming[0].date} · {upcoming[0].ceremony}
                  </>
                ) : (
                  "No upcoming bookings yet"
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-gold shrink-0">
              <Wallet className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink">Wallet Balance</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-ink sm:text-[30px]">
                ₹{walletBalance.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 flex items-center gap-1 text-[11.5px] font-semibold text-success">
                <TrendingUp className="size-3.5" />
                ₹{walletAddedThisWeek.toLocaleString("en-IN")}
                <span className="font-medium text-mute">added this week</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-peach shrink-0">
              <Star className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink">Reward Points</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-ink sm:text-[30px]">
                {loyaltyPoints.toLocaleString("en-IN")}<span className="text-[15px] font-semibold"> pts</span>
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-premium to-champagne"
                  style={{ width: `${Math.min(100, Math.round(loyaltyPoints / 10))}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-mute">
                {loyaltyPoints >= 1000 ? "Platinum tier unlocked" : `${Math.max(0, 1000 - loyaltyPoints)} pts to Platinum`}
              </p>
            </div>
          </div>
        </div>

        <div className="card card-lift p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <span className="icon-chip icon-chip-olive shrink-0">
              <Heart className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink">Wishlist</p>
              <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-ink sm:text-[30px]">
                {wishlistCount}
              </p>
              <p className="mt-2 truncate text-[11.5px] text-mute">
                {wishlistCount} saved service{wishlistCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bookings + Wallet */}
      <section className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card overflow-hidden xl:col-span-2" id="bookings">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5">
            <div>
              <h2 className="font-heading text-[19px] font-semibold text-foreground">Upcoming bookings</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Your next scheduled ceremonies</p>
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/70 p-1 text-[11px] font-semibold">
              <button type="button" onClick={() => setTab("upcoming")} className={tabClass(tab === "upcoming")}>
                Upcoming
              </button>
              <button type="button" onClick={() => setTab("history")} className={tabClass(tab === "history")}>
                History
              </button>
            </div>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table">
            <table className="data-table w-full text-left">
              <thead>
                <tr>
                  <th className="px-5">Ceremony</th>
                  <th>Date</th>
                  <th>Pujari</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th className="px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-[13px]">
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
                        <CalendarDays className="size-5" />
                      </div>
                      <p className="mt-3 font-heading text-lg font-semibold text-foreground">
                        {tab === "upcoming" ? "No upcoming bookings" : "No past bookings yet"}
                      </p>
                      <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
                        {tab === "upcoming"
                          ? "Reserve a ceremony with a verified pujari — it only takes a minute."
                          : "Completed and cancelled ceremonies will appear here."}
                      </p>
                      {tab === "upcoming" ? (
                        <button
                          type="button"
                          onClick={routerPushQuickBooking}
                          className="btn-terracotta mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
                        >
                          <Plus className="size-3.5" />
                          Book a puja
                        </button>
                      ) : null}
                    </td>
                  </tr>
                )}
                {shown.map((b, idx) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-xl text-[10px] font-bold ${
                            CEREMONY_TINTS[idx % CEREMONY_TINTS.length]
                          }`}
                        >
                          {b.ceremony.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{b.ceremony}</p>
                          <p className="truncate text-[11px] text-muted-foreground">{b.location || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">{b.date}</p>
                      <p className="text-[11px] text-muted-foreground">{b.time || ""}</p>
                    </td>
                    <td className="px-3 py-3.5 text-foreground">{b.pujari}</td>
                    <td className="px-3 py-3.5 font-semibold text-foreground">₹{b.amount.toLocaleString("en-IN")}</td>
                    <td className="px-3 py-3.5">{statusPill(b.status)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              b.pujariUserId
                                ? `/dashboard/chat?with=${encodeURIComponent(b.pujariUserId)}&name=${encodeURIComponent(b.pujari)}`
                                : "/dashboard/chat"
                            )
                          }
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-premium transition hover:bg-premium/10"
                        >
                          <MessageSquare className="size-3.5" />
                          Message
                        </button>
                        <button
                          type="button"
                          onClick={() => router.push("/dashboard/my-puja-hub#bookings")}
                          className="inline-flex min-h-11 items-center rounded-xl px-2.5 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border/70 px-5 py-3">
            <p className="text-[11px] text-muted-foreground">
              Showing {shown.length} of {myBookings.length} booking{myBookings.length === 1 ? "" : "s"}
            </p>
            <button
              type="button"
              onClick={() => router.push("/dashboard/my-puja-hub#bookings")}
              className="text-xs font-semibold text-premium transition hover:underline"
            >
              View all →
            </button>
          </div>
        </div>

        <div className="card-olive p-5">
          <div className="relative">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[19px] font-semibold text-[#FFF8F0]">Wallet</h2>
              <span className="pill border border-[#D4A853]/35 bg-[#D4A853]/15 text-[#F5D7BA]">Active</span>
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5D7BA]/70">Available balance</p>
            <p className="mt-1.5 font-heading text-[34px] font-semibold leading-none tracking-tight text-[#FFF8F0]">
              ₹{walletBalance.toLocaleString("en-IN")}
              <span className="text-[15px] font-medium text-[#F5D7BA]/75">.00</span>
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  const r = await addFunds(500, "wallet_topup")
                  showToast(r.ok ? "₹500 added to wallet" : (r.error || "Could not add money"))
                }}
                className="btn-terracotta h-10 rounded-xl text-[12.5px] font-semibold"
              >
                Add money
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await withdrawFunds(200)) showToast("₹200 withdrawn")
                  else showToast("Insufficient balance")
                }}
                className="h-10 rounded-xl border border-white/20 bg-white/[0.06] text-[12.5px] font-semibold text-[#FFF8F0] transition hover:bg-white/[0.12]"
              >
                Withdraw
              </button>
            </div>
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4A853]">Recent transactions</p>
              <div className="space-y-3">
                {walletTx.length === 0 && <p className="text-[12px] text-[#F5D7BA]/75">No wallet transactions yet.</p>}
                {walletTx.slice(0, 4).map((t) => (
                  <div key={t.id} className="flex items-center gap-3">
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                        t.type === "credit" ? "bg-[#2F7D46]/25 text-[#B9E3C5]" : "bg-[#FFB16E]/15 text-[#FFC9A0]"
                      }`}
                    >
                      {t.type === "credit" ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-[#FFF8F0]">{t.description}</p>
                      <p className="text-[11px] text-[#F5D7BA]/75">{t.date}</p>
                    </div>
                    <p
                      className={`ml-auto whitespace-nowrap text-[12.5px] font-bold ${
                        t.type === "credit" ? "text-[#B9E3C5]" : "text-[#FFF8F0]"
                      }`}
                    >
                      {t.type === "credit" ? "+" : "−"}₹{Number(t.amount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick booking + Activity */}
      <section className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2" id="quick">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-[19px] font-semibold text-foreground">Quick booking</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Book a ceremony in under a minute</p>
            </div>
            <span className="pill bg-premium/10 text-premium">
              <CreditCard className="size-3" />
              Fast track
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Ceremony
              </span>
              <div className="relative mt-1.5">
                <select value={ceremony} onChange={(e) => setCeremony(e.target.value)} className="field">
                  {serviceOpts.length === 0 ? <option value="">Loading ceremonies…</option> : null}
                  {serviceOpts.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} — ₹{c.price.toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Preferred pujari
              </span>
              <div className="relative mt-1.5">
                <select value={pujari} onChange={(e) => setPujari(e.target.value)} className="field">
                  {pujariOpts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Date &amp; time
              </span>
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="field mt-1.5"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Family profile
              </span>
              <div className="relative mt-1.5">
                <select value={family} onChange={(e) => setFamily(e.target.value)} className="field">
                  <option>Self — {displayName}</option>
                  {familyOpts.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </label>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleQuickBook}
              className="btn-terracotta inline-flex h-11 items-center gap-2 rounded-xl px-5 text-[13px] font-semibold"
            >
              <Sparkles className="size-4" />
              Confirm booking · ₹{selectedPrice.toLocaleString("en-IN")}
            </button>
            <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Clock3 className="size-3.5" />
              Free reschedule up to 24h
            </span>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-[19px] font-semibold text-foreground">Activity</h2>
            <span className="pill bg-primary/10 text-primary">Live</span>
          </div>
          {upcoming.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-4 py-8 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
                <Clock3 className="size-5" />
              </span>
              <p className="mt-3 text-[13px] font-semibold text-foreground">No recent activity</p>
              <p className="mt-1 text-[11px] text-muted-foreground">Your booking updates will show up here.</p>
            </div>
          ) : (
            <ol className="relative ml-1.5 space-y-4 border-l border-border">
              {upcoming.slice(0, 4).map((b, i) => (
                <li key={b.id} className="relative pl-4">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[5px] top-1.5 size-2.5 rounded-full ring-4 ${
                      b.status === "accepted"
                        ? "bg-success ring-success/15"
                        : b.status === "ongoing"
                          ? "bg-premium ring-premium/15"
                          : "bg-champagne ring-champagne/25"
                    }`}
                  />
                  <p className="text-[12.5px] font-semibold text-foreground">
                    {b.status === "accepted"
                      ? "Booking confirmed"
                      : b.status === "ongoing"
                        ? "Ceremony in progress"
                        : "Request pending"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {b.ceremony} · {b.date}
                    {i === 0 ? " · Latest" : ""}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <p className="py-8 text-center text-[11px] text-muted-foreground">
        © 2026 PujaQuick · Sacred services, thoughtfully delivered.
      </p>
    </div>
  )
}
