"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { BadgeCheck, ShieldCheck, Star } from "lucide-react"
import { HashScroll, HubSection } from "@/components/dashboard/HubPrimitives"
import { PujariServices } from "@/components/dashboard/PujariServices"

type CustomerReview = {
  id: string
  rating: number
  comment: string
  createdAt: string
  bookingId: string
  customerName: string
  serviceName: string
}

type PujariProfile = {
  id?: string
  isVerified?: boolean
  trustScore?: number
  ratingAvg?: number
  reviewCount?: number
}

type ProfileData = {
  user?: { pujariProfile?: PujariProfile | null } | null
}

export function PujariServicesReputation() {
  return (
    <div className="space-y-5">
      <HashScroll />

      <HubSection
        id="services"
        title="Service Management"
        subtitle="Add, edit, price and control the services you offer"
      >
        <PujariServices embedded />
      </HubSection>

      <HubSection
        id="reviews"
        title="Reviews & Reputation"
        subtitle="Real customer feedback, service-specific ratings and verification status"
      >
        <PujariReviewsPanel />
      </HubSection>
    </div>
  )
}

function PujariReviewsPanel() {
  const [reviews, setReviews] = React.useState<CustomerReview[]>([])
  const [profile, setProfile] = React.useState<PujariProfile | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [ratingFilter, setRatingFilter] = React.useState<number | "all">("all")
  const [serviceFilter, setServiceFilter] = React.useState<string>("all")

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const profRes = await fetch("/api/profile", { credentials: "include", cache: "no-store" })
      const profData = await profRes.json().catch(() => null) as ProfileData | null
      const pujariId = profData?.user?.pujariProfile?.id
      setProfile(profData?.user?.pujariProfile ?? null)

      if (!pujariId) {
        setReviews([])
        return
      }

      const [revRes, bookRes] = await Promise.all([
        fetch(`/api/reviews?pujariId=${encodeURIComponent(pujariId)}`, { credentials: "include", cache: "no-store" }),
        fetch("/api/bookings", { credentials: "include", cache: "no-store" }),
      ])
      const revData = await revRes.json().catch(() => null) as {
        success?: boolean
        reviews?: Array<Record<string, unknown>>
      } | null
      const bookData = await bookRes.json().catch(() => null) as {
        bookings?: Array<Record<string, unknown>>
      } | null
      const serviceByBooking = new Map<string, string>()
      ;(bookData?.bookings || []).forEach((b) => {
        const svc = b.service as { name?: string } | undefined
        serviceByBooking.set(String(b.id), svc?.name || String(b.notes || "Puja Service"))
      })
      if (!revRes.ok || !revData?.success) throw new Error("Could not load reviews.")
      setReviews((revData.reviews || []).map((r) => ({
        id: String(r.id),
        rating: Number(r.rating || 0),
        comment: String(r.comment || ""),
        createdAt: String(r.createdAt || "").slice(0, 10),
        bookingId: String(r.bookingId || ""),
        customerName: String((r.user as { name?: string } | undefined)?.name || "Customer"),
        serviceName: serviceByBooking.get(String(r.bookingId)) || "Puja Service",
      })))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load reviews.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { queueMicrotask(() => { void load() }) }, [load])

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : Number(profile?.ratingAvg || 0)
  const totalReviews = reviews.length || Number(profile?.reviewCount || 0)
  const services = React.useMemo(() => Array.from(new Set(reviews.map((r) => r.serviceName))).sort(), [reviews])
  const filtered = reviews.filter(
    (r) => (ratingFilter === "all" || r.rating === ratingFilter) && (serviceFilter === "all" || r.serviceName === serviceFilter)
  )
  const byService = React.useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>()
    reviews.forEach((r) => {
      const cur = map.get(r.serviceName) || { sum: 0, count: 0 }
      cur.sum += r.rating
      cur.count += 1
      map.set(r.serviceName, cur)
    })
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, avg: v.sum / v.count, count: v.count }))
      .sort((a, b) => b.count - a.count)
  }, [reviews])

  return (
    <div className="space-y-3">
      {/* Compact reputation summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-muted-foreground">Average rating</p>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="font-heading text-[26px] font-bold text-foreground">{avgRating.toFixed(1)}</span>
            <Star className="size-5 fill-warning text-warning" />
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{totalReviews} customer review{totalReviews === 1 ? "" : "s"}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-muted-foreground">Trust score</p>
          <p className="mt-1.5 font-heading text-[26px] font-bold text-primary">
            {profile?.trustScore ? Math.round(Number(profile.trustScore)) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Verified partner metrics</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-muted-foreground">Verification</p>
          <div className="mt-2 flex items-center gap-2">
            {profile?.isVerified ? (
              <BadgeCheck className="size-5 text-success" />
            ) : (
              <ShieldCheck className="size-5 text-warning" />
            )}
            <span className="text-[14px] font-semibold text-foreground">
              {profile?.isVerified ? "Verified Pujari" : "Verification pending"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {profile?.isVerified ? "Identity and rituals verified by PujaQuick" : "Complete your profile for verification"}
          </p>
        </div>
      </div>

      {byService.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <h3 className="mb-3 font-heading text-[14px] font-semibold text-foreground">Service-specific ratings</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {byService.map((s) => (
              <div key={s.name} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-canvas/50 px-3 py-2">
                <span className="min-w-0 truncate text-xs font-medium text-foreground">{s.name}</span>
                <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-foreground">
                  <Star className="size-3.5 fill-warning text-warning" />
                  {s.avg.toFixed(1)} <span className="font-normal text-muted-foreground">({s.count})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 shadow-soft">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Filter</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", 5, 4, 3, 2, 1] as const).map((v) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => setRatingFilter(v)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                ratingFilter === v
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              )}
            >
              {v === "all" ? "All ratings" : `${v} ★`}
            </button>
          ))}
        </div>
        {services.length > 1 && (
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter reviews by service"
            className="ml-auto h-8 rounded-lg border border-border bg-surface px-2 text-xs text-foreground"
          >
            <option value="all">All services</option>
            {services.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
      </div>

      {error ? (
        <div className="rounded-2xl border border-danger/20 bg-danger/10 px-4 py-4 text-sm text-danger">
          {error}{" "}
          <button type="button" onClick={() => void load()} className="font-semibold underline">Retry</button>
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          Loading reviews…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          {reviews.length === 0
            ? "No customer reviews yet. Reviews from completed ceremonies will appear here."
            : "No reviews match the selected filters."}
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {r.customerName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-foreground">{r.customerName}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{r.serviceName} · {r.createdAt}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className={cn("size-3.5", r.rating >= i ? "fill-warning text-warning" : "fill-border text-border")} />
                  ))}
                </div>
              </div>
              {r.comment ? <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{r.comment}</p> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
