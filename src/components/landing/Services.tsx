"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Clock, IndianRupee, Star, ArrowRight } from "lucide-react"
import { SERVICES_CATALOG, type CatalogService } from "@/lib/services-catalog"

function toCatalog(d: { slug: string; name: string; description?: string; durationMin?: number; basePrice?: number; category?: string; popular?: boolean; imageUrl?: string }): CatalogService {
  return {
    id: d.slug, slug: d.slug, name: d.name, shortName: d.name,
    category: d.popular ? "popular" : "ceremonies", categoryLabel: d.category || "Ceremony",
    duration: d.durationMin ? d.durationMin + " min" : "90 min",
    price: Number(d.basePrice || 0), popular: Boolean(d.popular),
    description: d.description || "", significance: d.description || "",
    image: d.imageUrl || "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1200&q=80", gallery: d.imageUrl ? [d.imageUrl] : ["https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1200&q=80"],
    benefits: [], itemsRequired: [], ritualSteps: [], inclusions: [], rating: 0, reviewCount: 0,
  }
}

export function Services() {
  const [catalog, setCatalog] = React.useState<CatalogService[]>([])
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => { let cancelled = false; fetch("/api/services", { cache: "no-store" }).then(async (r) => r.json()).then((d: { services?: Array<Record<string, unknown>> }) => { if (cancelled) return; setLoading(false); if (!Array.isArray(d.services)) return; const editorial = new Map(SERVICES_CATALOG.map((x) => [x.slug, x])); setCatalog(d.services.map((row) => { const slug = String(row.slug || ""); const ed = editorial.get(slug); const base = toCatalog({ slug, name: String(row.name || slug), description: String(row.description || ""), durationMin: Number(row.durationMin || 90), basePrice: Number(row.basePrice || 0), category: String(row.category || ""), popular: Boolean(row.popular), imageUrl: String(row.imageUrl || "") }); return ed ? { ...ed, ...base, image: base.image || ed.image, gallery: base.gallery.length ? base.gallery : ed.gallery, description: base.description || ed.description } : base })) }).catch(() => { if (!cancelled) setLoading(false) }); return () => { cancelled = true } }, [])

  // Popular ceremonies first — matches the approved "Popular Pooja Services" row
  const filtered = [...catalog].sort((a, b) => Number(b.popular) - Number(a.popular)).slice(0, 8)

  return (
    <section id="services" className="relative py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8">
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Reference heading row: title left, view-all link right */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 animate-in fade-in duration-300">
          <h2 className="font-heading text-[26px] font-bold leading-tight tracking-tight text-[#292524] sm:text-[32px]">
            Popular Pooja Services
          </h2>
          <Link
            href="/services"
            className="group inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-[#303D25] transition-colors hover:text-[#9C4C30]"
          >
            View All Services
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading && catalog.length === 0 && [0, 1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-[#EBD6C4] bg-white/70" aria-hidden="true">
              <div className="aspect-[4/3] animate-pulse bg-[#F5D7BA]/60" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-2/3 animate-pulse rounded bg-[#F5D7BA]/70" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-[#F5D7BA]/50" />
              </div>
            </div>
          ))}
          {filtered.map((service) => (
            <article key={service.slug} className="group flex flex-col animate-in fade-in duration-300">
              <Link
                href={`/services/${service.slug}`}
                className="block relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#EBD6C4] bg-[#F5D7BA]/40 shadow-[0_20px_40px_-28px_rgba(41,37,36,0.6)] transition-shadow hover:shadow-[0_26px_48px_-26px_rgba(41,37,36,0.6)]"
              >
                <Image
                  src={service.image}
                  alt={service.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#25351F]/40 via-transparent to-transparent" />
                {service.popular ? (
                  <span className="absolute left-3 top-3 rounded-full bg-[#C97858] px-2.5 py-1 text-[10.5px] font-bold text-[#FFF8F0] shadow-sm">
                    Popular
                  </span>
                ) : null}
                <span className="absolute right-3 top-3 rounded-full bg-[#FFF8F0]/92 px-2.5 py-1 text-[10.5px] font-semibold text-[#303D25] shadow-sm">
                  {service.categoryLabel}
                </span>
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#FFF8F0]/92 px-2.5 py-1 text-[11px] font-bold text-[#292524] shadow-sm">
                  <Star className="size-3 fill-[#D4A853] text-[#D4A853]" />
                  {service.rating > 0 ? service.rating.toFixed(1) : "New"}
                </span>
              </Link>

              <div className="mt-3.5 flex flex-1 flex-col text-center">
                <h3 className="font-heading text-[16.5px] font-bold leading-snug text-[#292524] transition-colors group-hover:text-[#9C4C30]">
                  {service.name}
                </h3>
                <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12.5px] text-[#74665C]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5 text-[#C97858]" />
                    {service.duration}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-[#303D25]">
                    <IndianRupee className="size-3.5" />
                    {service.price.toLocaleString("en-IN")}
                  </span>
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 flex-1 rounded-full border-[#EBD6C4] bg-white/85 text-[12.5px] font-semibold text-[#303D25] hover:bg-white hover:text-[#25351F]"
                    asChild
                  >
                    <Link href={`/services/${service.slug}`}>View Details</Link>
                  </Button>
                  <Button
                    size="sm"
                    className="btn-terracotta h-9 flex-1 rounded-full text-[12.5px]"
                    asChild
                  >
                    <Link href={`/booking?service=${encodeURIComponent(service.name)}`}>Book Now</Link>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center animate-in fade-in duration-300">
          <Button size="lg" variant="outline" className="gap-2 rounded-full border-[#EBD6C4] bg-white/85 px-7 font-semibold text-[#303D25] hover:bg-white" asChild>
            <Link href="/services">Explore All Ceremonies <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
