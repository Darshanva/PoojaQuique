"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sparkles,
  Heart,
  Home,
  Moon,
  Search,
  Filter,
  X,
  Clock,
  IndianRupee,
  Star,
  ArrowRight,
} from "lucide-react"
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
  { id: "all", label: "All Services", icon: Sparkles },
  { id: "popular", label: "Popular", icon: Sparkles },
  { id: "ceremonies", label: "Life Ceremonies", icon: Heart },
  { id: "home", label: "Home & Property", icon: Home },
  { id: "planetary", label: "Planetary Peace", icon: Moon },
]

const priceRanges = [
  { label: "Under ₹3,000", min: 0, max: 3000 },
  { label: "₹3,000 - ₹5,000", min: 3000, max: 5000 },
  { label: "₹5,000 - ₹10,000", min: 5000, max: 10000 },
  { label: "Above ₹10,000", min: 10000, max: Infinity },
]

export function ServicesClient() {
  const [catalog, setCatalog] = React.useState<CatalogService[]>([])
  React.useEffect(() => { let cancelled = false; fetch("/api/services", { cache: "no-store" }).then(async (r) => r.json()).then((d: { services?: Array<Record<string, unknown>> }) => { if (cancelled || !Array.isArray(d.services)) return; const editorial = new Map(SERVICES_CATALOG.map((x) => [x.slug, x])); setCatalog(d.services.map((row) => { const slug = String(row.slug || ""); const ed = editorial.get(slug); const base = toCatalog({ slug, name: String(row.name || slug), description: String(row.description || ""), durationMin: Number(row.durationMin || 90), basePrice: Number(row.basePrice || 0), category: String(row.category || ""), popular: Boolean(row.popular), imageUrl: String(row.imageUrl || "") }); return ed ? { ...ed, ...base, image: base.image || ed.image, gallery: base.gallery.length ? base.gallery : ed.gallery, description: base.description || ed.description, significance: ed.significance, benefits: ed.benefits, itemsRequired: ed.itemsRequired, ritualSteps: ed.ritualSteps, inclusions: ed.inclusions } : base })) }).catch(() => null); return () => { cancelled = true } }, [])
  const [activeCategory, setActiveCategory] = React.useState<"all" | ServiceCategory>("all")
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedPriceRange, setSelectedPriceRange] = React.useState<{ min: number; max: number } | null>(null)
  const [showFilters, setShowFilters] = React.useState(false)
  const [sortBy, setSortBy] = React.useState<"popular" | "price-low" | "price-high" | "rating" | "duration">("popular")
  const [visibleCount, setVisibleCount] = React.useState(12)

  const filteredServices = React.useMemo(() => {
    let result = activeCategory === "all" ? [...catalog] : catalog.filter((s) => s.category === activeCategory)

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.categoryLabel.toLowerCase().includes(q))
    }

    if (selectedPriceRange) {
      result = result.filter((s) => s.price >= selectedPriceRange.min && s.price <= selectedPriceRange.max)
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        result.sort((a, b) => b.price - a.price)
        break
      case "rating":
        result.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        break
      case "duration":
        result.sort((a, b) => parseFloat(a.duration) - parseFloat(b.duration))
        break
      default:
        result.sort((a, b) => Number(b.popular) - Number(a.popular) || b.rating - a.rating)
    }
    return result
  }, [activeCategory, searchQuery, selectedPriceRange, sortBy])

  const visible = filteredServices.slice(0, visibleCount)
  const hasActiveFilters = selectedPriceRange !== null || searchQuery.length > 0

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedPriceRange(null)
    setVisibleCount(12)
  }

  return (
    <section id="services" className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div className="mb-10" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-4 text-sm font-medium text-primary">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                All Spiritual Services
              </span>
              <h1 className="font-heading text-3xl min-[420px]:text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1]">
                <span className="text-primary">Explore</span> <span className="text-foreground">Ceremonies</span>
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-2 lg:hidden">
                <Filter className="size-4" />
                Filters
                {selectedPriceRange ? <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">1</span> : null}
              </Button>
              <div className="glass flex min-w-0 flex-1 items-center gap-2 rounded-xl px-3 sm:px-4 py-2 lg:flex-none">
                <label htmlFor="sort" className="hidden text-sm text-muted-foreground min-[420px]:block">Sort by:</label>
                <Select value={sortBy} onValueChange={(value) => value && setSortBy(value as typeof sortBy)}>
                  <SelectTrigger id="sort" className="h-10 min-w-0 flex-1 border-0 bg-transparent shadow-none lg:min-w-[160px] lg:flex-none">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popular">Most Popular</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="duration">Shortest Duration</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            From daily prayers to life&apos;s biggest milestones &mdash; find the perfect Pujari for every occasion with transparent pricing and verified experts.
          </p>
        </motion.div>

        <motion.div className="flex flex-wrap gap-2 mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setActiveCategory(cat.id); setVisibleCount(12) }}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border",
                activeCategory === cat.id ? "bg-primary/10 text-foreground border-primary/30 shadow-sm" : "glass text-muted-foreground hover:text-foreground hover:bg-card border-border"
              )}
            >
              <cat.icon className={cn("size-4", activeCategory === cat.id && "text-primary")} />
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* Mobile filters */}
        {showFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink/40" onClick={() => setShowFilters(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-full sm:w-[380px] max-w-[90vw] bg-background shadow-soft overflow-y-auto p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-xl font-bold">Filters</h2>
                <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}><X className="size-5" /></Button>
              </div>
              <FiltersPanel searchQuery={searchQuery} onSearchChange={(v) => { setSearchQuery(v); setVisibleCount(12) }} selectedPriceRange={selectedPriceRange} onSelectPriceRange={(r) => { setSelectedPriceRange(r); setVisibleCount(12) }} />
            </div>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
          <aside className="hidden lg:block lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            <div className="glass p-4 sm:p-6 rounded-2xl border border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-lg font-semibold">Filters</h2>
                {hasActiveFilters && <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1"><X className="size-3.5" />Clear</Button>}
              </div>
              <FiltersPanel searchQuery={searchQuery} onSearchChange={(v) => { setSearchQuery(v); setVisibleCount(12) }} selectedPriceRange={selectedPriceRange} onSelectPriceRange={(r) => { setSelectedPriceRange(r); setVisibleCount(12) }} />
            </div>
          </aside>

          <div className="w-full">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">{filteredServices.length} service{filteredServices.length !== 1 ? "s" : ""} found</p>
              <div className="glass rounded-xl p-1 flex items-center gap-1">
                <button onClick={() => setViewMode("grid")} className={cn("p-2 rounded-lg transition-all duration-200", viewMode === "grid" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")} aria-label="Grid view">
                  <div className="w-5 h-5 grid grid-cols-2 gap-1"><div className="bg-current/50 rounded" /><div className="bg-current/50 rounded" /><div className="bg-current/50 rounded" /><div className="bg-current/50 rounded" /></div>
                </button>
                <button onClick={() => setViewMode("list")} className={cn("p-2 rounded-lg transition-all duration-200", viewMode === "list" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")} aria-label="List view">
                  <div className="w-5 h-5 flex flex-col gap-1"><div className="h-1 bg-current/50 rounded" /><div className="h-1 bg-current/50 rounded" /><div className="h-1 bg-current/50 rounded" /></div>
                </button>
              </div>
            </div>

            {filteredServices.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center">
                <Sparkles className="size-8 mx-auto mb-3 text-muted-foreground" />
                <p className="font-semibold">No services found</p>
                <p className="text-sm text-muted-foreground mt-1">Try a different search or clear filters.</p>
                <Button variant="outline" className="mt-4" onClick={clearFilters}>Clear filters</Button>
              </div>
            ) : (
              <motion.div className={cn(viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" : "space-y-4")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
                {visible.map((service, index) => (
                  <ServiceCard key={service.slug} service={service} index={index} viewMode={viewMode} />
                ))}
              </motion.div>
            )}

            {visibleCount < filteredServices.length && (
              <div className="text-center mt-12">
                <Button size="lg" variant="glass" className="gap-2" onClick={() => setVisibleCount((c) => c + 9)}>
                  Load More Services
                  <Sparkles className="size-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function FiltersPanel({ searchQuery, onSearchChange, selectedPriceRange, onSelectPriceRange }: { searchQuery: string; onSearchChange: (v: string) => void; selectedPriceRange: { min: number; max: number } | null; onSelectPriceRange: (r: { min: number; max: number } | null) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="service-search" className="block text-xs font-medium text-muted-foreground mb-2">Search Services</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input id="service-search" type="search" placeholder="Search ceremonies..." className="glass border-border pl-9" value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} />
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="font-medium text-sm text-foreground">Price Range</h3>
        <div className="space-y-2">
          {priceRanges.map((range) => {
            const active = selectedPriceRange?.min === range.min && selectedPriceRange?.max === range.max
            return (
              <label key={range.label} className={cn("flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border", active ? "bg-primary/10 border-primary/30" : "glass hover:bg-card border-border")}>
                <input type="checkbox" checked={active} onChange={(e) => onSelectPriceRange(e.target.checked ? { min: range.min, max: range.max } : null)} className="size-4 rounded border-border accent-primary" />
                <span className="text-sm font-medium">{range.label}</span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function ServiceCard({ service, index, viewMode }: { service: CatalogService; index: number; viewMode: "grid" | "list" }) {
  if (viewMode === "list") {
    return (
      <motion.article className="glass group flex flex-col gap-3 min-[560px]:flex-row min-[560px]:items-center sm:gap-4 p-4 rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03, duration: 0.35 }}>
        <div className="relative w-full min-[560px]:w-24 sm:w-28 aspect-[16/9] min-[560px]:aspect-auto min-[560px]:h-24 sm:h-28 rounded-xl overflow-hidden bg-muted shrink-0">
          <Image src={service.image} alt={service.name} fill sizes="112px" className="object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-heading text-lg font-semibold text-foreground truncate">{service.name}</h3>
            {service.popular && <span className="px-2 py-0.5 text-xs font-bold bg-warning text-white rounded-full">Popular</span>}
            <span className="px-2 py-0.5 text-xs text-muted-foreground bg-muted rounded-full">{service.categoryLabel}</span>
          </div>
          <p className="text-sm text-muted-foreground mb-2 line-clamp-1">{service.description}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1"><Clock className="size-4" />{service.duration}</span>
            <span className="flex items-center gap-1"><Star className="size-4 fill-warning text-warning" />{service.rating} <span className="text-muted-foreground">({service.reviewCount})</span></span>
            <span className="font-semibold text-primary flex items-center"><IndianRupee className="size-4" />{service.price.toLocaleString("en-IN")}</span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0 min-[560px]:flex-col">
          <Button size="sm" asChild className="flex-1 gap-1 min-[560px]:flex-none"><Link href={`/services/${service.slug}`}>View <ArrowRight className="size-3.5" /></Link></Button>
          <Button size="sm" variant="outline" asChild className="flex-1 min-[560px]:flex-none"><Link href={`/booking?service=${encodeURIComponent(service.name)}`}>Book Now</Link></Button>
        </div>
      </motion.article>
    )
  }

  return (
    <motion.article className="glass group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20 hover:-translate-y-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03, duration: 0.35 }}>
      <Card variant="glass" className="h-full border-border flex flex-col overflow-hidden p-0">
        <Link href={`/services/${service.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-muted">
          <Image src={service.image} alt={service.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0" />
          <div className="absolute top-3 left-3 right-3 flex justify-between gap-2">
            {service.popular ? <span className="px-3 py-1 text-xs font-bold bg-warning text-white rounded-full shadow">Popular</span> : <span />}
            <span className="px-2 py-1 text-xs font-medium text-white/95 bg-black/35 backdrop-blur rounded-full">{service.categoryLabel}</span>
          </div>
          <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white text-xs font-medium">
            <Star className="size-3.5 fill-warning text-warning" />
            <span>{service.rating}</span>
            <span className="text-white/80">({service.reviewCount})</span>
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
            <Button size="sm" variant="outline" className="flex-1" asChild><Link href={`/services/${service.slug}`}>View Details</Link></Button>
            <Button size="sm" className="flex-1" asChild><Link href={`/booking?service=${encodeURIComponent(service.name)}`}>Book Now</Link></Button>
          </div>
        </div>
      </Card>
    </motion.article>
  )
}
