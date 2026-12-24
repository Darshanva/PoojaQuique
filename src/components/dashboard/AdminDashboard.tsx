"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast-store"
import { useBookingsStore } from "@/lib/bookings-store"
import {
  Users,
  UserCheck,
  CalendarDays,
  IndianRupee,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  BadgeCheck,
  SlidersHorizontal,
  CreditCard,
  Scale,
} from "lucide-react"

type RangeKey = "6m" | "30d" | "7d"
const RANGE_DAYS: Record<RangeKey, number> = { "6m": 183, "30d": 30, "7d": 7 }
const RANGE_BUCKETS: Record<RangeKey, number> = { "6m": 6, "30d": 4, "7d": 7 }

/** Real booking counts bucketed across the selected window. */
function buildTrend(
  items: Array<{ createdAt?: string }>,
  range: RangeKey,
  nowTs: number
) {
  const days = RANGE_DAYS[range]
  const n = RANGE_BUCKETS[range]
  const span = (days * 86400000) / n
  const start = nowTs - days * 86400000
  const counts = new Array<number>(n).fill(0)
  for (const b of items) {
    const t = new Date(b.createdAt || "").getTime()
    if (Number.isNaN(t) || t < start) continue
    let idx = Math.floor((t - start) / span)
    if (idx >= n) idx = n - 1
    if (idx < 0) continue
    counts[idx]++
  }
  const labels = counts.map((_, i) => {
    const d = new Date(start + i * span)
    if (range === "6m") return d.toLocaleDateString("en-IN", { month: "short" })
    if (range === "30d") return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    return d.toLocaleDateString("en-IN", { weekday: "short" })
  })
  return { counts, labels }
}

/** Month-over-month change from real join/booking dates; null when not computable. */
function monthDelta(dates: Array<string | undefined>, nowTs: number): string | null {
  const d30 = nowTs - 30 * 86400000
  const d60 = nowTs - 60 * 86400000
  let cur = 0
  let prev = 0
  for (const s of dates) {
    const t = new Date(s || "").getTime()
    if (Number.isNaN(t)) continue
    if (t >= d30) cur++
    else if (t >= d60) prev++
  }
  if (prev > 0) {
    const pct = Math.round(((cur - prev) / prev) * 1000) / 10
    return `${pct >= 0 ? "+" : ""}${pct}%`
  }
  if (cur > 0) return `+${cur} this month`
  return null
}

/** Hand-rolled area/line trend chart — matches the approved Bookings Trend card. */
function TrendChart({ counts, labels }: { counts: number[]; labels: string[] }) {
  const w = 640
  const h = 236
  const padL = 42
  const padR = 26
  const padT = 26
  const padB = 34
  const rawMax = Math.max(...counts, 1)
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)))
  const step = Math.max(Math.ceil(rawMax / 4 / (magnitude / 10)) * (magnitude / 10), 1)
  const niceMax = step * 4
  const n = counts.length
  const x = (i: number) => padL + (i * (w - padL - padR)) / Math.max(n - 1, 1)
  const y = (v: number) => padT + (1 - v / niceMax) * (h - padT - padB)
  const fmt = (v: number) => (v >= 1000 ? `${Math.round((v / 1000) * 10) / 10}K` : String(v))
  const line = counts.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")
  const area = `${line} L${x(n - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`
  const last = counts[n - 1]
  const badgeX = Math.min(x(n - 1), w - 74)
  const badgeY = Math.max(y(last) - 34, 4)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Bookings trend chart">
      <defs>
        <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0B65A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#F0B65A" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((t) => {
        const v = (niceMax / 4) * t
        return (
          <g key={t}>
            <line x1={padL} y1={y(v)} x2={w - padR} y2={y(v)} stroke="#EBD6C4" strokeWidth="1" />
            <text x={padL - 10} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#74665C" fontWeight="600">
              {fmt(v)}
            </text>
          </g>
        )
      })}
      <path d={area} fill="url(#trendArea)" />
      <path d={line} fill="none" stroke="#E09A3F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {counts.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill="#FFF8F0" stroke="#E09A3F" strokeWidth="2.5" />
      ))}
      {labels.map((l, i) => (
        <text key={i} x={x(i)} y={h - 10} textAnchor="middle" fontSize="11.5" fill="#74665C" fontWeight="600">
          {l}
        </text>
      ))}
      <g transform={`translate(${badgeX} ${badgeY})`}>
        <rect width="66" height="26" rx="8" fill="#F3C778" />
        <text x="33" y="17.5" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4A3210">
          {last.toLocaleString("en-IN")}
        </text>
      </g>
    </svg>
  )
}

const quickActions = [
  { label: "Verify Pujaris", href: "/dashboard/admin/pujaris", icon: BadgeCheck, badgeKey: "verify" as const },
  { label: "Manage Services", href: "/dashboard/admin/content", icon: SlidersHorizontal },
  { label: "View Payments", href: "/dashboard/admin/payments", icon: CreditCard },
  { label: "Review Disputes", href: "/dashboard/admin/disputes", icon: Scale },
]

export function AdminDashboard() {
  const { bookings } = useBookingsStore()
  const [adminUsers, setAdminUsers] = React.useState<Array<{ id: string; name: string; joinDate: string; bookings: number; role?: string }>>([])
  const [adminPayments, setAdminPayments] = React.useState<Array<{ id: string; transactionId: string; amount: number; status: string; userName: string; ceremony?: string }>>([])
  const [pujaris, setPujaris] = React.useState<Array<{ id?: string; status?: string; isVerified?: boolean }>>([])
  const [range, setRange] = React.useState<RangeKey>("6m")
  const [nowTs] = React.useState(() => Date.now())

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
      if (puRes?.ok) { const d = await puRes.json().catch(() => null) as { pujaris?: typeof pujaris } | null; if (Array.isArray(d?.pujaris)) setPujaris(d.pujaris) }
    })()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const totalBookings = bookings.length
  const totalUsers = adminUsers.length
  const pujariCount = pujaris.length
  const pendingVerifications = pujaris.filter((p) => !p.isVerified && p.status !== "verified").length
  const revenue = adminPayments.filter((p) => p.status === "success").reduce((sum, p) => sum + Number(p.amount || 0), 0)
  const failedPayments = adminPayments.filter((p) => p.status === "failed")
  const pendingDisputes = bookings.filter((b) => b.refundRequested).length
  const fraudAlerts = failedPayments.length

  const users = adminUsers.slice(0, 5).map((u) => ({ name: u.name, joined: u.joinDate, bookings: u.bookings, status: "Active" }))
  const payments = adminPayments.slice(0, 5).map((p) => ({ tx: p.transactionId.slice(0, 18), amount: "₹" + Number(p.amount || 0).toLocaleString("en-IN"), type: "Booking", status: p.status === "success" ? "Paid" : p.status === "pending" ? "Pending" : p.status === "refunded" ? "Refunded" : "Failed" }))
  const disputes = bookings.filter((b) => b.refundRequested).slice(0, 5).map((b) => ({ id: b.id, user: b.customerName, amount: "₹" + Number(b.amount || 0).toLocaleString("en-IN"), reason: b.notes || "Refund requested", status: "Open" }))

  const usersDelta = monthDelta(adminUsers.map((u) => u.joinDate), nowTs)
  const bookingsDelta = monthDelta(bookings.map((b) => b.createdAt), nowTs)
  const trend = React.useMemo(() => buildTrend(bookings, range, nowTs), [bookings, range, nowTs])
  const windowTotal = trend.counts.reduce((s, v) => s + v, 0)

  const resolveDispute = (bookingId: string) => {
    toast.success("Dispute review noted for booking " + bookingId.slice(0, 8) + ". Refund status is managed in Payments.")
  }

  const kpis = [
    { label: "Total Users", value: totalUsers.toLocaleString("en-IN"), delta: usersDelta, sub: "Registered accounts", icon: Users, chip: "icon-chip-olive" },
    { label: "Pujaris", value: pujariCount.toLocaleString("en-IN"), delta: null, sub: pendingVerifications > 0 ? `${pendingVerifications} pending verification` : "All profiles verified", icon: UserCheck, chip: "icon-chip-gold" },
    { label: "Bookings", value: totalBookings.toLocaleString("en-IN"), delta: bookingsDelta, sub: "All-time bookings", icon: CalendarDays, chip: "icon-chip-peach" },
    { label: "Revenue", value: "₹" + revenue.toLocaleString("en-IN"), delta: null, sub: "Paid payments", icon: IndianRupee, chip: "icon-chip-terracotta" },
  ]

  return (
    <div className="max-w-[1400px]">
      {/* Reference greeting row */}
      <section className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-heading text-[30px] font-semibold leading-tight tracking-tight text-foreground sm:text-[36px]">
            Admin Overview
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Platform insights, users, pujaris and bookings at a glance
          </p>
        </div>
        <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#EBD6C4] bg-white/85 px-3.5 text-[13px] font-semibold text-[#303D25] shadow-sm transition hover:bg-white">
          <CalendarDays className="size-4 text-[#C97858]" aria-hidden="true" />
          <span className="sr-only">Trend range</span>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as RangeKey)}
            className="cursor-pointer bg-transparent pr-1 text-[13px] font-semibold text-[#303D25] outline-none [color-scheme:light]"
          >
            <option value="6m">Last 6 months</option>
            <option value="30d">Last 30 days</option>
            <option value="7d">Last 7 days</option>
          </select>
          <ChevronDown className="size-4 text-[#74665C]" aria-hidden="true" />
        </label>
      </section>

      {/* Reference KPI row */}
      <section className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon
          return (
            <div key={k.label} className="card card-lift p-4 sm:p-5">
              <div className="flex items-start gap-3.5">
                <span className={`icon-chip ${k.chip} shrink-0`}>
                  <Icon className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[#292524]">{k.label}</p>
                  <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight text-[#292524] sm:text-[30px]">
                    {k.value}
                  </p>
                  {k.delta ? (
                    <p className="mt-2 flex items-center gap-1 text-[12px] font-bold text-success">
                      <ArrowUpRight className="size-3.5" />
                      {k.delta}
                    </p>
                  ) : (
                    <p className="mt-2 truncate text-[11.5px] font-medium text-[#74665C]">{k.sub}</p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </section>

      {/* Trend + Quick actions */}
      <section className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-heading text-[17px] font-bold text-[#292524]">Bookings Trend</h3>
            <span className="pill bg-[#F7C7A6]/40 text-[#9C4C30]">{windowTotal.toLocaleString("en-IN")} in window</span>
          </div>
          {windowTotal > 0 ? (
            <TrendChart counts={trend.counts} labels={trend.labels} />
          ) : (
            <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#EBD6C4] bg-[#FFF8F0]/70 text-center">
              <CalendarDays className="size-6 text-[#C97858]" />
              <p className="text-sm font-semibold text-[#303D25]">No bookings in this window</p>
              <p className="text-[12px] text-[#74665C]">Try a wider range to see the trend.</p>
            </div>
          )}
        </div>

        <div className="card relative overflow-hidden p-5">
          <h3 className="font-heading text-[17px] font-bold text-[#292524]">Quick Actions</h3>
          <div className="mt-2 divide-y divide-[#EBD6C4]/80">
            {quickActions.map((a) => {
              const Icon = a.icon
              return (
                <Link
                  key={a.label}
                  href={a.href}
                  className="group flex min-h-14 items-center gap-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[#C97858]/40"
                >
                  <span className="icon-chip icon-chip-gold size-9 shrink-0">
                    <Icon className="size-[17px]" />
                  </span>
                  <span className="flex-1 text-[13.5px] font-semibold text-[#292524] transition-colors group-hover:text-[#9C4C30]">
                    {a.label}
                  </span>
                  {a.badgeKey === "verify" && pendingVerifications > 0 ? (
                    <span className="rounded-full bg-[#F7C7A6]/55 px-2.5 py-1 text-[11px] font-bold text-[#9C4C30]">
                      {pendingVerifications} pending
                    </span>
                  ) : null}
                  <ChevronRight className="size-4 shrink-0 text-[#74665C] transition-transform group-hover:translate-x-0.5" />
                </Link>
              )
            })}
          </div>
          {/* Lotus watermark — reference bottom-right ornament */}
          <svg
            viewBox="0 0 120 80"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-3 w-44 text-[#D4A853] opacity-30"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M60 72 C 40 62, 28 46, 26 28 C 42 34, 54 50, 60 72 Z" />
            <path d="M60 72 C 80 62, 92 46, 94 28 C 78 34, 66 50, 60 72 Z" />
            <path d="M60 72 C 50 56, 48 38, 54 20 C 62 36, 64 54, 60 72 Z" />
            <path d="M60 72 C 70 56, 72 38, 66 20 C 58 36, 56 54, 60 72 Z" />
            <path d="M18 72 C 34 67, 48 68, 60 72 C 72 68, 86 67, 102 72" />
          </svg>
        </div>
      </section>

      {/* Users + Payments */}
      <section className="mb-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-heading text-[17px] font-bold text-[#292524]">Users</h3>
            <Link href="/dashboard/admin/users" className="inline-flex items-center gap-1 text-xs font-bold text-[#9C4C30] hover:underline">
              View all <ArrowRight className="size-3.5" />
            </Link>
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
                {users.length === 0 ? (
                  <tr><td colSpan={4} className="py-6 text-center text-[13px] text-muted-foreground">No users loaded yet.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-heading text-[17px] font-bold text-[#292524]">Payments</h3>
            <Link href="/dashboard/admin/payments" className="inline-flex items-center gap-1 text-xs font-bold text-success hover:underline">
              {"₹" + revenue.toLocaleString("en-IN")} <ArrowRight className="size-3.5" />
            </Link>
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
                {payments.length === 0 ? (
                  <tr><td colSpan={4} className="py-6 text-center text-[13px] text-muted-foreground">No payments loaded yet.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Disputes + Fraud */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-4 sm:p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-heading text-[17px] font-bold text-[#292524]">Disputes</h3>
            <span className="text-xs font-bold text-danger uppercase tracking-wider">{pendingDisputes} open</span>
          </div>
          <div className="space-y-3">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-muted border border-line hover:bg-canvas transition"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold truncate text-foreground">{d.user}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {d.amount} · {d.reason}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-surface border border-line text-[10px] font-semibold text-foreground">
                    {d.status}
                  </span>
                  <button onClick={() => resolveDispute(d.id)} className="text-[11px] font-semibold text-primary hover:underline">Resolve</button>
                </div>
              </div>
            ))}
            {disputes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-muted/60 p-4 text-center text-[13px] text-muted-foreground">
                No open disputes — all bookings are settled.
              </p>
            ) : null}
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <h3 className="font-heading text-[17px] font-bold text-[#292524] mb-5">Fraud detection</h3>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between p-3 rounded-xl bg-warning/10 border border-warning/20">
              <div>
                <p className="text-[12px] font-semibold text-warning">Failed payments</p>
                <p className="text-[10px] text-muted-foreground">{failedPayments.length} payment(s) failed</p>
              </div>
              <Link href="/dashboard/admin/fraud" className="text-[11px] font-bold text-warning hover:underline">Review</Link>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-warning/10 border border-warning/20">
              <div>
                <p className="text-[12px] font-semibold text-warning">Pending payments</p>
                <p className="text-[10px] text-muted-foreground">{adminPayments.filter((p) => p.status === "pending").length} awaiting completion</p>
              </div>
              <Link href="/dashboard/admin/payments" className="text-[11px] font-bold text-warning hover:underline">Monitor</Link>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-danger/10 border border-danger/20">
              <div>
                <p className="text-[12px] font-semibold text-danger">Refunds processed</p>
                <p className="text-[10px] text-muted-foreground">{adminPayments.filter((p) => p.status === "refunded").length} refunded payment(s)</p>
              </div>
              <span className="text-[11px] font-bold text-danger">{fraudAlerts} flagged</span>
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
    </div>
  )
}
