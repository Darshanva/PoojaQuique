"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore } from "@/lib/bookings-store"
import { useWalletStore } from "@/lib/wallet-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import { MessageSquare, CalendarDays, Wallet, Star, Heart } from "lucide-react"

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
  const { user } = useAuth()
  const router = useRouter()
  const { bookings, createBooking, getForCustomer } = useBookingsStore()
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
    fetch("/api/services", { cache: "no-store" }).then(async (r) => r.json()).then((d: { services?: Array<{ name: string; basePrice?: number }> }) => { if (cancelled || !Array.isArray(d.services)) return; const opts = d.services.map((x) => ({ name: x.name, price: Number(x.basePrice || 0) })); setServiceOpts(opts); if (opts[0]) setCeremony((prev) => prev || opts[0].name) }).catch(() => null)
    fetch("/api/pujari/availability", { cache: "no-store", credentials: "include" }).then(async (r) => r.json()).then((d: { availability?: Array<{ id: string; name?: string }> }) => { if (cancelled || !Array.isArray(d.availability)) return; setPujariOpts([{ id: "any", name: "Any available" }, ...d.availability.map((p) => ({ id: p.id, name: p.name || "Pujari" }))]) }).catch(() => null)
    return () => { cancelled = true }
  }, [])
  const [dateTime, setDateTime] = React.useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); return d.toISOString().slice(0, 16) })
  const [family, setFamily] = React.useState("Self")
  const [familyOpts, setFamilyOpts] = React.useState<string[]>([])
  React.useEffect(() => { let cancelled = false; fetch("/api/family", { credentials: "include", cache: "no-store" }).then(async (r) => r.json()).then((d: { members?: Array<{ name?: string }> }) => { if (!cancelled && Array.isArray(d.members)) setFamilyOpts(d.members.map((m) => String(m.name || "")).filter(Boolean)) }).catch(() => null); return () => { cancelled = true } }, [])
  const [banner, setBanner] = React.useState<string | null>(null)

  const displayName = user?.name || "Devotee"
  const myBookings = bookings.filter((b) => !user?.id || b.customerId === user.id || b.customerName === displayName)
  const upcoming = myBookings.filter((b) => ["pending", "accepted", "ongoing"].includes(b.status))
  const history = myBookings.filter((b) => ["completed", "cancelled"].includes(b.status))
  const shown = tab === "upcoming" ? upcoming : history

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
      amount: serviceOpts.find((s) => s.name === ceremony)?.price || 0,
      location: family,
    })
    setBanner("Booking request submitted! The pujari will respond shortly.")
    window.setTimeout(() => setBanner(null), 4000)
  }

  const routerPushQuickBooking = () => {
    router.push("/booking")
  }

  return (
    <div className="max-w-[1400px]">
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

      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Namaste, {displayName.split(" ")[0]} 🙏</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your puja bookings this week.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={routerPushQuickBooking}
            className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold inline-flex items-center gap-2 shadow-lg shadow-primary/25"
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
              <p className="text-xs font-semibold text-muted-foreground">Upcoming bookings</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">{String(upcoming.length).padStart(2, "0")}</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-primary/10 text-primary grid place-items-center"><CalendarDays className="size-4" /></span>
          </div>
          <div className="flex items-center gap-2 mt-3">
            {upcoming[0] ? (<>
              <span className="pill bg-emerald-50 text-emerald-600">Next: {upcoming[0].date}</span>
              <span className="text-[11px] text-muted-foreground">{upcoming[0].ceremony}</span>
            </>) : (
              <span className="text-[11px] text-muted-foreground">No upcoming bookings</span>
            )}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Wallet balance</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">₹{walletBalance.toLocaleString("en-IN")}</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-champagne/20 text-[#8F6520] grid place-items-center"><Wallet className="size-4" /></span>
          </div>
          <div className="flex items-center gap-1.5 mt-3">
            <span className="text-[11px] font-semibold text-success">₹{walletTx.filter((t) => t.type === "credit" && t.date >= weekAgo).reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString("en-IN")}</span>
            <span className="text-[11px] text-muted-foreground">added this week</span>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Loyalty points</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">{(myBookings.filter((b) => b.status === "completed").length * 100).toLocaleString("en-IN")}</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-premium/10 text-premium grid place-items-center"><Star className="size-4" /></span>
          </div>
          <div className="mt-3">
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-premium" style={{ width: `${Math.min(100, Math.round((myBookings.filter((b) => b.status === "completed").length * 100) / 10))}%` }} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">{Math.max(0, 1000 - myBookings.filter((b) => b.status === "completed").length * 100)} pts to Platinum</p>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Wishlist</p>
              <p className="text-[22px] sm:text-[28px] font-extrabold tracking-tight mt-1.5">{String(wishlistCount).padStart(2, "0")}</p>
            </div>
            <span className="w-9 h-9 rounded-lg bg-warning/10 text-warning grid place-items-center"><Heart className="size-4" /></span>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-[11px] text-muted-foreground">{wishlistCount} saved service{wishlistCount === 1 ? "" : "s"}</span>
          </div>
        </div>
      </section>

      {/* Bookings + Wallet */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="card xl:col-span-2" id="bookings">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <div>
              <h2 className="text-[15px] font-bold">Upcoming bookings</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Your next scheduled ceremonies</p>
            </div>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-muted text-[11px] font-semibold">
              <button
                onClick={() => setTab("upcoming")}
                className={`px-3 py-1.5 rounded-md ${tab === "upcoming" ? "bg-surface shadow-sm text-foreground" : "text-muted-foreground"}`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setTab("history")}
                className={`px-3 py-1.5 rounded-md ${tab === "history" ? "bg-surface shadow-sm text-foreground" : "text-muted-foreground"}`}
              >
                History
              </button>
            </div>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground border-y border-line bg-canvas/60">
                  <th className="font-bold px-5 py-2.5">Ceremony</th>
                  <th className="font-bold px-3 py-2.5">Date</th>
                  <th className="font-bold px-3 py-2.5">Pujari</th>
                  <th className="font-bold px-3 py-2.5">Amount</th>
                  <th className="font-bold px-3 py-2.5">Status</th>
                  <th className="font-bold px-3 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="text-[13px] divide-y divide-line">
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">
                      No bookings yet. Use Quick booking below.
                    </td>
                  </tr>
                )}
                {shown.map((b) => (
                  <tr key={b.id} className="hover:bg-canvas/60 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary grid place-items-center text-[10px] font-bold">
                          {b.ceremony.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-foreground">{b.ceremony}</p>
                          <p className="text-[11px] text-muted-foreground">{b.location || "—"}</p>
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
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => router.push(b.pujariUserId ? `/dashboard/chat?with=${encodeURIComponent(b.pujariUserId)}&name=${encodeURIComponent(b.pujari)}` : "/dashboard/chat")}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-primary hover:bg-primary/10"
                        >
                          <MessageSquare className="size-3.5" />Message
                        </button>
                        <button
                          type="button"
                          onClick={() => router.push("/dashboard/bookings")}
                          className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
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
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-bold">Wallet</h2>
            <span className="pill bg-secondary/10 text-secondary">Active</span>
          </div>
          <p className="text-[11px] font-semibold text-muted-foreground">Available balance</p>
          <p className="text-[26px] sm:text-[34px] font-extrabold tracking-tight leading-none mt-1">
            ₹{walletBalance.toLocaleString("en-IN")}<span className="text-[15px] text-muted-foreground font-semibold">.00</span>
          </p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button onClick={() => { addFunds(500); showToast("₹500 added to wallet") }} className="h-9 rounded-lg bg-primary hover:bg-primary-hover text-white text-[12px] font-semibold">
              Add money
            </button>
            <button onClick={() => { if (withdrawFunds(200)) showToast("₹200 withdrawn"); else showToast("Insufficient balance") }} className="h-9 rounded-lg bg-surface border border-line text-[12px] font-semibold hover:bg-muted">
              Withdraw
            </button>
          </div>
          <div className="mt-5 pt-4 border-t border-line">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground mb-3">Recent transactions</p>
            <div className="space-y-3">
              {walletTx.length === 0 && <p className="text-[12px] text-muted-foreground">No wallet transactions yet.</p>}
              {walletTx.slice(0, 4).map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <span className={"w-8 h-8 rounded-lg grid place-items-center text-xs " + (t.type === "credit" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-danger")}>{t.type === "credit" ? "↑" : "↓"}</span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold truncate">{t.description}</p>
                    <p className="text-[11px] text-muted-foreground">{t.date}</p>
                  </div>
                  <p className={"ml-auto text-[12.5px] font-bold " + (t.type === "credit" ? "text-success" : "")}>{t.type === "credit" ? "+" : "−"}₹{Number(t.amount || 0).toLocaleString("en-IN")}</p>
                </div>
              ))}
                      </div>
          </div>
        </div>
      </section>

      {/* Quick booking */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-bold">Quick booking</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Book a ceremony in under a minute</p>
            </div>
            <span className="pill bg-primary/10 text-primary">Fast track</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-muted-foreground">Ceremony</span>
              <select
                value={ceremony}
                onChange={(e) => setCeremony(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 rounded-xl border border-line bg-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {serviceOpts.map((c) => (
                  <option key={c.name} value={c.name}>{c.name} — ₹{c.price.toLocaleString("en-IN")}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-muted-foreground">Preferred pujari</span>
              <select
                value={pujari}
                onChange={(e) => setPujari(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 rounded-xl border border-line bg-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {pujariOpts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-muted-foreground">Date & time</span>
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 rounded-xl border border-line bg-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-muted-foreground">Family profile</span>
              <select
                value={family}
                onChange={(e) => setFamily(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 rounded-xl border border-line bg-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option>Self — {displayName}</option>
                {familyOpts.map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              onClick={handleQuickBook}
              className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold shadow-lg shadow-primary/20"
            >
              Confirm booking · ₹{(serviceOpts.find((s) => s.name === ceremony)?.price || 0).toLocaleString("en-IN")}
            </button>
            <span className="text-[11px] text-muted-foreground ml-auto flex items-center gap-1.5">
              Free reschedule up to 24h
            </span>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-bold">Activity</h2>
            <span className="text-[11px] text-muted-foreground">Live</span>
          </div>
          <ol className="relative border-l border-line ml-1.5 space-y-4">
            {upcoming.slice(0, 4).map((b, i) => (
              <li key={b.id} className="pl-4 relative">
                <span
                  className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full ${
                    i === 0 ? "bg-success" : "bg-primary"
                  } ring-4 ring-emerald-50`}
                />
                <p className="text-[12.5px] font-semibold text-foreground">
                  {b.status === "accepted" ? "Booking confirmed" : "Request pending"}
                </p>
                <p className="text-[11px] text-muted-foreground">{b.ceremony} · {b.date}</p>
              </li>
            ))}
            {upcoming.length === 0 && (
              <li className="pl-4 text-[12px] text-muted-foreground">No recent activity</li>
            )}
          </ol>
        </div>
      </section>

      <p className="text-center text-[11px] text-muted-foreground py-8">
        © 2026 PujaQuick · Sacred services, thoughtfully delivered.
      </p>
    </div>
  )
}
