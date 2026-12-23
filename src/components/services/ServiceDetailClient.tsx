"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Clock,
  IndianRupee,
  Star,
  Shield,
  CheckCircle,
  Heart,
  Calendar,
  MapPin,
  Sparkles,
  Phone,
} from "lucide-react"
import { SERVICES_CATALOG, getRelatedServices, type CatalogService } from "@/lib/services-catalog"
import { useWishlistStore } from "@/lib/wishlist-store"

interface Props { slug: string }


const RECENT_KEY = "pujaquick_recently_viewed"

function trackRecent(item: { slug: string; name: string; image: string; price: number }) {
  if (typeof window === "undefined") return
  try {
    const raw = null
    const list = raw ? (JSON.parse(raw) as typeof item[]) : []
    const next = [item, ...list.filter((x) => x.slug !== item.slug)].slice(0, 8)
    // recently viewed is session-only
  } catch { /* ignore */ }
}

export function ServiceDetailClient({ slug }: Props) {
  const [service, setService] = React.useState<CatalogService | null | undefined>(undefined)
  const [reviews, setReviews] = React.useState<Array<{ name: string; rating: number; date: string; text: string }>>([])
  React.useEffect(() => {
    let cancelled = false
    const ctl = new AbortController()
    const timer = window.setTimeout(() => ctl.abort(), 8000)
    fetch("/api/services", { cache: "no-store", signal: ctl.signal }).then(async (r) => r.json()).then((d: { services?: Array<Record<string, unknown>> }) => {
      if (cancelled) return
      const row = (d.services || []).find((x) => String(x.slug) === slug)
      const ed = SERVICES_CATALOG.find((x) => x.slug === slug)
      // No DB row (e.g. service not yet created in admin): fall back to the
      // curated catalog entry so catalog links (footer, landing) still resolve.
      // When a DB row exists it always wins (merged below).
      if (!row) { setService(ed ?? null); return }
      const base: CatalogService = ed ? { ...ed } : { id: slug, slug, name: String(row.name || slug), shortName: String(row.name || slug), category: "ceremonies", categoryLabel: String(row.category || "Ceremony"), duration: String(row.durationMin || 90) + " min", price: Number(row.basePrice || 0), popular: Boolean(row.popular), description: String(row.description || ""), significance: String(row.description || ""), image: String(row.imageUrl || ""), gallery: row.imageUrl ? [String(row.imageUrl)] : [], benefits: [], itemsRequired: [], ritualSteps: [], inclusions: [], rating: 0, reviewCount: 0 }
      setService({ ...base, id: String(row.id || slug), slug, name: String(row.name || base.name), price: Number(row.basePrice ?? base.price), duration: row.durationMin ? String(row.durationMin) + " min" : base.duration, description: String(row.description || base.description), image: String(row.imageUrl || base.image), gallery: row.imageUrl ? [String(row.imageUrl)] : base.gallery, popular: Boolean(row.popular), categoryLabel: String(row.category || base.categoryLabel) })
    }).catch(() => { if (!cancelled) setService(SERVICES_CATALOG.find((x) => x.slug === slug) ?? null) })
    fetch("/api/reviews", { cache: "no-store" }).then(async (r) => r.json()).then((d: { reviews?: Array<Record<string, unknown>> }) => {
      if (cancelled || !Array.isArray(d.reviews)) return
      setReviews(d.reviews.map((r) => ({ name: String((r.user as { name?: string } | undefined)?.name || "Devotee"), rating: Number(r.rating || 5), date: String(r.createdAt || "").slice(0, 10), text: String(r.comment || "") })).filter((r) => r.text))
    }).catch(() => null)
    return () => { cancelled = true; window.clearTimeout(timer); ctl.abort() }
  }, [slug])
  const avgRating = reviews.length ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10 : 0
  const { items, addItem, removeItem } = useWishlistStore()
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null)
  const [activeImage, setActiveImage] = React.useState(0)

  React.useEffect(() => {
    if (service) trackRecent({ slug: service.slug, name: service.name, image: service.image, price: service.price })
  }, [service])

  if (service === undefined) {
    return <div className="min-h-[40vh] flex items-center justify-center text-sm text-muted-foreground">Loading service...</div>
  }
  if (!service) {
    notFound()
  }

  const related = getRelatedServices(service, 3)
  const inWishlist = items.some((i) => i.ceremony === service.name)

  const handleWishlist = () => {
    if (inWishlist) {
      const item = items.find((i) => i.ceremony === service.name)
      if (item) removeItem(item.id)
      setSavedMsg("Removed from wishlist.")
    } else {
      addItem({ id: `w_${service.slug}`, name: service.name, pujari: "Verified Pujari", ceremony: service.name, price: service.price })
      setSavedMsg("Saved to wishlist.")
    }
    window.setTimeout(() => setSavedMsg(null), 2500)
  }

  return (
    <div className="min-h-dvh bg-background">
      {/* Hero */}
      <section className="relative">
        <div className="relative h-[320px] sm:h-[420px] lg:h-[520px] bg-muted">
          <Image src={service.gallery[activeImage] || service.image || "https://images.unsplash.com/photo-1604601638406-edc29b54b632?auto=format&fit=crop&w=1600&q=80"} alt={service.name} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
          <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-8 sm:pb-12">
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className="bg-white/20 text-white border-white/20 backdrop-blur">{service.categoryLabel}</Badge>
              {service.popular && <Badge className="bg-warning text-white border-warning">Popular</Badge>}
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">{service.name}</h1>
            <p className="text-white/90 max-w-2xl text-sm sm:text-base">{service.description}</p>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-white/90 text-sm">
              <span className="flex items-center gap-1.5"><Clock className="size-4" />{service.duration}</span>
              <span className="flex items-center gap-1.5"><Star className="size-4 fill-warning text-warning" />{avgRating || service.rating} ({reviews.length || service.reviewCount} reviews)</span>
              <span className="flex items-center gap-1.5"><Shield className="size-4" />Verified Pujaris</span>
            </div>
          </div>
        </div>
        {/* Gallery thumbnails */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-5 relative z-10">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {service.gallery.map((img, i) => (
              <button key={img} onClick={() => setActiveImage(i)} className={`relative w-20 h-16 sm:w-28 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 ${activeImage === i ? "border-primary" : "border-white/60"}`}>
                <Image src={img} alt={`${service.name} ${i + 1}`} fill sizes="112px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {savedMsg && <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">{savedMsg}</div>}
        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          <div className="space-y-8">
            <Card className="p-4 sm:p-6 border-border">
              <h2 className="font-heading text-2xl font-bold mb-3">About this ceremony</h2>
              <p className="text-muted-foreground leading-relaxed">{service.description}</p>
              <Separator className="my-5" />
              <h3 className="font-semibold text-foreground mb-2">Significance</h3>
              <p className="text-muted-foreground leading-relaxed">{service.significance}</p>
            </Card>

            <Card className="p-4 sm:p-6 border-border">
              <h2 className="font-heading text-2xl font-bold mb-4">Ritual details</h2>
              <ol className="space-y-3">
                {service.ritualSteps.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <span className="text-muted-foreground pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <div className="grid sm:grid-cols-2 gap-6">
              <Card className="p-4 sm:p-6 border-border">
                <h2 className="font-heading text-xl font-bold mb-4">Benefits</h2>
                <ul className="space-y-2">
                  {service.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle className="size-4 text-success mt-0.5 shrink-0" /><span>{b}</span></li>
                  ))}
                </ul>
              </Card>
              <Card className="p-4 sm:p-6 border-border">
                <h2 className="font-heading text-xl font-bold mb-4">Items required</h2>
                <ul className="space-y-2">
                  {service.itemsRequired.map((it) => (
                    <li key={it} className="flex items-start gap-2 text-sm text-muted-foreground"><span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /><span>{it}</span></li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card className="p-4 sm:p-6 border-border">
              <h2 className="font-heading text-2xl font-bold mb-4">What&apos;s included</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {service.inclusions.map((inc) => (
                  <div key={inc} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle className="size-4 text-primary mt-0.5 shrink-0" /><span>{inc}</span></div>
                ))}
              </div>
            </Card>

            <Card className="p-4 sm:p-6 border-border">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-heading text-2xl font-bold">Reviews</h2>
                <div className="flex items-center gap-1 text-sm"><Star className="size-4 fill-warning text-warning" /><span className="font-semibold">{avgRating || service.rating}</span><span className="text-muted-foreground">({reviews.length || service.reviewCount})</span></div>
              </div>
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.name + r.date} className="p-4 rounded-xl bg-muted/40 border border-border">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">{r.name.split(" ").map(n=>n[0]).join("")}</div>
                        <div>
                          <p className="text-sm font-semibold">{r.name}</p>
                          <p className="text-[11px] text-muted-foreground">{r.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">{Array.from({length:5}).map((_,i)=><Star key={i} className={`size-3.5 ${i < r.rating ? "fill-warning text-warning" : "text-muted"}`} />)}</div>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.text}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Booking sidebar */}
          <div className="space-y-4">
            <Card className="p-4 sm:p-6 border-border sticky top-24">
              <p className="text-sm text-muted-foreground mb-1">Starting from</p>
              <p className="font-heading text-3xl font-bold text-primary flex items-center mb-4"><IndianRupee className="size-7" />{service.price.toLocaleString("en-IN")}</p>
              <div className="space-y-3 text-sm mb-6">
                <div className="flex items-center justify-between"><span className="text-muted-foreground flex items-center gap-2"><Clock className="size-4" />Duration</span><span className="font-medium">{service.duration}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground flex items-center gap-2"><Shield className="size-4" />Pujaris</span><span className="font-medium">Verified & background-checked</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground flex items-center gap-2"><MapPin className="size-4" />Service</span><span className="font-medium">At your home/venue</span></div>
              </div>
              <div className="flex flex-col gap-3">
                <Button size="lg" className="w-full gap-2" asChild>
                  <Link href={`/booking?service=${encodeURIComponent(service.name)}`}><Calendar className="size-4" />Book Now</Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full gap-2" onClick={handleWishlist}>
                  <Heart className={`size-4 ${inWishlist ? "fill-danger text-danger" : ""}`} />{inWishlist ? "Saved to Wishlist" : "Save to Wishlist"}
                </Button>
                <Button size="lg" variant="ghost" className="w-full gap-2" asChild>
                  <a href="tel:+918000000000"><Phone className="size-4" />Talk to support</a>
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground mt-4 text-center">Free cancellation up to 24 hours before the ceremony.</p>
            </Card>

            <Card className="p-5 border-border">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-success/10 text-success grid place-items-center shrink-0"><Sparkles className="size-5" /></span>
                <div>
                  <p className="font-semibold text-sm">PujaQuick assurance</p>
                  <p className="text-xs text-muted-foreground mt-1">Verified pujari, transparent pricing, and support throughout your ceremony.</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-14">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-heading text-2xl font-bold">Related services</h2>
                <p className="text-muted-foreground text-sm mt-1">You may also like these ceremonies.</p>
              </div>
              <Button variant="outline" asChild><Link href="/services">View all</Link></Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((s) => (
                <Link key={s.slug} href={`/services/${s.slug}`} className="glass group rounded-2xl overflow-hidden border border-border hover:border-primary/20 hover:shadow-md transition-all">
                  <div className="relative aspect-[4/3] bg-muted">
                    <Image src={s.image} alt={s.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{s.name}</p>
                    <div className="flex items-center justify-between mt-2 text-sm">
                      <span className="text-muted-foreground flex items-center gap-1"><Clock className="size-3.5" />{s.duration}</span>
                      <span className="font-semibold text-primary">₹{s.price.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
