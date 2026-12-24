"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sparkles, Heart, Home, Moon, Clock, IndianRupee, Star, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { SERVICES_CATALOG, type CatalogService, type ServiceCategory } from "@/lib/services-catalog"

function toCatalog(d: { slug: string; name: string; description?: string; durationMin?: number; basePrice?: number; category?: string; popular?: boolean; imageUrl?: string }): CatalogService {
  return {
    id: d.slug, slug: d.slug, name: d.name, shortName: d.name,
    category: d.popular ? "popular" : "ceremonies", categoryLabel: d.category || "Ceremony",
    duration: d.durationMin ? d.durationMin + " min" : "90 min",
    price: Number(d.basePrice || 0), popular: Boolean(d.popular),
    description: d.description || "", significance: d.description || "",
    image: d.imageUrl || "https://images.unsplash.com/photo-1604601638406-edc29b54b632?auto=format&fit=crop&w=1200&q=80", gallery: d.imageUrl ? [d.imageUrl] : ["https://images.unsplash.com/photo-1604601638406-edc29b54b632?auto=format&fit=crop&w=1200&q=80"],
    benefits: [], itemsRequired: [], ritualSteps: [], inclusions: [], rating: 0, reviewCount: 0,
  }
}


const categories: { id: "all" | ServiceCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "all", label: "All", icon: Sparkles },
  { id: "popular", label: "Popular", icon: Sparkles },
  { id: "ceremonies", label: "Life Ceremonies", icon: Heart },
  { id: "home", label: "Home & Property", icon: Home },
  { id: "planetary", label: "Planetary Peace", icon: Moon },
]

export function Services() {
  const [catalog, setCatalog] = React.useState<CatalogService[]>([])
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => { let cancelled = false; fetch("/api/services", { cache: "no-store" }).then(async (r) => r.json()).then((d: { services?: Array<Record<string, unknown>> }) => { if (cancelled) return; setLoading(false); if (!Array.isArray(d.services)) return; const editorial = new Map(SERVICES_CATALOG.map((x) => [x.slug, x])); setCatalog(d.services.map((row) => { const slug = String(row.slug || ""); const ed = editorial.get(slug); const base = toCatalog({ slug, name: String(row.name || slug), description: String(row.description || ""), durationMin: Number(row.durationMin || 90), basePrice: Number(row.basePrice || 0), category: String(row.category || ""), popular: Boolean(row.popular), imageUrl: String(row.imageUrl || "") }); return ed ? { ...ed, ...base, image: base.image || ed.image, gallery: base.gallery.length ? base.gallery : ed.gallery, description: base.description || ed.description } : base })) }).catch(() => { if (!cancelled) setLoading(false) }); return () => { cancelled = true } }, [])
  const [activeCategory, setActiveCategory] = React.useState<"all" | ServiceCategory>("all")
  const filtered = (activeCategory === "all" ? catalog : catalog.filter((s) => s.category === activeCategory)).slice(0, 8)

  return (
    <section id="services" className="relative py-14 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8">
      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-6 text-sm font-medium text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Our Spiritual Services
          </span>
          <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-4">
            <span className="text-foreground">Explore</span> <span className="text-primary">Ceremonies</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            From daily prayers to life&apos;s biggest milestones &mdash; find the perfect Pujari for every occasion with transparent pricing and verified experts.
          </p>
        </motion.div>

        <motion.div className="flex flex-wrap justify-center gap-2 mb-12" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.5 }}>
          {categories.map((cat) => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={cn("flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border", activeCategory === cat.id ? "bg-primary/10 text-foreground border-primary/30 shadow-sm" : "glass text-muted-foreground hover:text-foreground hover:bg-card border-border")}>
              <cat.icon className={cn("size-4", activeCategory === cat.id && "text-primary")} />
              {cat.label}
            </button>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading && catalog.length === 0 && [0,1,2,3].map((i) => (
            <div key={i} className="glass overflow-hidden rounded-2xl" aria-hidden="true">
              <div className="aspect-[4/3] animate-pulse bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
          {filtered.map((service, index) => (
            <motion.article key={service.slug} className="glass group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20 hover:-translate-y-1" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.03, duration: 0.35 }}>
              <Card variant="glass" className="h-full border-border flex flex-col overflow-hidden p-0">
                <Link href={`/services/${service.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-muted">
                  <Image src={service.image} alt={service.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0" />
                  <div className="absolute top-3 left-3 right-3 flex justify-between gap-2">
                    {service.popular ? <span className="px-3 py-1 text-xs font-bold bg-warning text-white rounded-full shadow">Popular</span> : <span />}
                    <span className="px-2 py-1 text-xs font-medium text-white/95 bg-black/35 backdrop-blur rounded-full">{service.categoryLabel}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white text-xs font-medium">
                    <Star className="size-3.5 fill-warning text-warning" />
                    <span>{service.rating}</span>
                  </div>
                </Link>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{service.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{service.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="size-4" />{service.duration}</span>
                    <span className="font-heading text-lg font-bold text-primary flex items-center"><IndianRupee className="size-4" />{service.price.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex gap-2 mt-auto">
                    <Button size="sm" variant="outline" className="flex-1" asChild><Link href={`/services/${service.slug}`}>Details</Link></Button>
                    <Button size="sm" className="flex-1" asChild><Link href={`/booking?service=${encodeURIComponent(service.name)}`}>Book</Link></Button>
                  </div>
                </div>
              </Card>
            </motion.article>
          ))}
        </div>

        <motion.div className="text-center mt-12" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.4 }}>
          <Button size="lg" variant="glass" className="gap-2" asChild>
            <Link href="/services">View All Services <ArrowRight className="size-4" /></Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
