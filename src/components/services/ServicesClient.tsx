"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Checkbox,
  CheckboxIndicator,
} from "@/components/ui/checkbox"
import {
  Sparkles,
  Heart,
  Home,
  Flower2,
  Baby,
  Church,
  Star,
  Moon,
  Sun,
  Leaf,
  BookOpen,
  Calendar,
  Search,
  Filter,
  X,
  Clock,
  IndianRupee,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toneText, toneTint } from "@/lib/tone"

const serviceCategories = [
  {
    id: "popular",
    label: "Popular",
    icon: Sparkles,
    color: "primary",
    services: [
      { id: "ganesh", name: "Ganesh Puja", icon: Sparkles, duration: "1.5 hrs", price: 2100, popular: true, description: "Remove obstacles and bring prosperity" },
      { id: "lakshmi", name: "Lakshmi Puja", icon: Star, duration: "2 hrs", price: 3500, popular: true, description: "Invoke wealth and abundance" },
      { id: "satyanarayan", name: "Satyanarayan Katha", icon: BookOpen, duration: "3 hrs", price: 4200, popular: true, description: "Divine storytelling for blessings" },
      { id: "rudrabhishek", name: "Rudrabhishek", icon: Flower2, duration: "2.5 hrs", price: 5100, popular: true, description: "Shiva worship for peace and health" },
    ],
  },
  {
    id: "ceremonies",
    label: "Life Ceremonies",
    icon: Heart,
    color: "premium",
    services: [
      { id: "wedding", name: "Wedding Ceremony", icon: Church, duration: "4+ hrs", price: 15000, popular: false, description: "Complete Vedic wedding rituals" },
      { id: "engagement", name: "Engagement (Roka)", icon: Heart, duration: "2 hrs", price: 5500, popular: false, description: "Traditional engagement ceremony" },
      { id: "mundan", name: "Mundan Ceremony", icon: Baby, duration: "1.5 hrs", price: 3100, popular: false, description: "First haircut ceremony for child" },
      { id: "namkaran", name: "Namkaran Sanskar", icon: Baby, duration: "1.5 hrs", price: 2800, popular: false, description: "Naming ceremony for newborn" },
    ],
  },
  {
    id: "home",
    label: "Home & Property",
    icon: Home,
    color: "success",
    services: [
      { id: "griha-pravesh", name: "Griha Pravesh", icon: Home, duration: "3 hrs", price: 5500, popular: true, description: "Housewarming ceremony for new home" },
      { id: "vastu", name: "Vastu Shanti", icon: Leaf, duration: "2.5 hrs", price: 4500, popular: false, description: "Harmonize home energy" },
      { id: "bhoomi", name: "Bhoomi Puja", icon: Leaf, duration: "2 hrs", price: 3800, popular: false, description: "Groundbreaking ceremony" },
      { id: "office", name: "Office Opening", icon: Sun, duration: "2 hrs", price: 4200, popular: false, description: "Business inauguration ceremony" },
    ],
  },
  {
    id: "planetary",
    label: "Planetary Peace",
    icon: Moon,
    color: "secondary",
    services: [
      { id: "navagraha", name: "Navagraha Shanti", icon: Moon, duration: "3 hrs", price: 6500, popular: true, description: "Pacify all nine planets" },
      { id: "shani", name: "Shani Shanti", icon: Star, duration: "2.5 hrs", price: 4800, popular: false, description: "Saturn appeasement ritual" },
      { id: "mangal", name: "Mangal Dosh Nivaran", icon: Calendar, duration: "2 hrs", price: 4200, popular: false, description: "Mars dosha removal" },
      { id: "kaal-sarp", name: "Kaal Sarp Dosh", icon: Sparkles, duration: "3.5 hrs", price: 7200, popular: false, description: "Rahu-Ketu dosha remedy" },
    ],
  },
]

const allServices = serviceCategories.flatMap((cat) =>
  cat.services.map((s) => ({ ...s, category: cat.id, categoryLabel: cat.label }))
)

const languages = ["Hindi", "English", "Sanskrit", "Tamil", "Telugu", "Bengali", "Marathi", "Gujarati", "Kannada", "Malayalam"]
const sects = ["Smarta", "Shaiva", "Vaishnava", "Shakta", "Ganapatya", "Kaumara", "Surya"]
const priceRanges = [
  { label: "Under ₹3,000", min: 0, max: 3000 },
  { label: "₹3,000 - ₹5,000", min: 3000, max: 5000 },
  { label: "₹5,000 - ₹10,000", min: 5000, max: 10000 },
  { label: "₹10,000 - ₹20,000", min: 10000, max: 20000 },
  { label: "Above ₹20,000", min: 20000, max: Infinity },
]

export function ServicesClient() {
  const [activeCategory, setActiveCategory] = React.useState("all")
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = React.useState("")
  const handleSearchChange = (value: string) => setSearchQuery(value)
  const [selectedLanguages, setSelectedLanguages] = React.useState<string[]>([])
  const [selectedSects, setSelectedSects] = React.useState<string[]>([])
  const [selectedPriceRange, setSelectedPriceRange] = React.useState<{ min: number; max: number } | null>(null)
  const [minRating, setMinRating] = React.useState(0)
  const [availableNow, setAvailableNow] = React.useState(false)
  const [showFilters, setShowFilters] = React.useState(false)
  const [sortBy, setSortBy] = React.useState<"popular" | "price-low" | "price-high" | "rating" | "duration">("popular")

  const filteredServices = React.useMemo(() => {
    let result = activeCategory === "all" ? allServices : allServices.filter((s) => s.category === activeCategory)

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.description.toLowerCase().includes(query)
      )
    }

    if (selectedLanguages.length > 0) {
      // Mock filter - in real app would filter by Pujari languages
      // Using deterministic filtering based on service ID hash
      result = result.filter((s) => {
        const hash = s.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return hash % 10 > 2
      })
    }

    if (selectedSects.length > 0) {
      result = result.filter((s) => {
        const hash = s.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return hash % 10 > 2
      })
    }

    if (selectedPriceRange) {
      result = result.filter(
        (s) => s.price >= selectedPriceRange.min && s.price <= selectedPriceRange.max
      )
    }

    if (minRating > 0) {
      result = result.filter((s) => {
        const hash = s.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return hash % 10 > 3
      })
    }

    if (availableNow) {
      result = result.filter((s) => {
        const hash = s.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return hash % 10 > 4
      })
    }

    // Sort
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        result.sort((a, b) => b.price - a.price)
        break
      case "rating":
        // Deterministic "random" sort based on ID
        result.sort((a, b) => {
          const hashA = a.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
          const hashB = b.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
          return hashA - hashB
        })
        break
      case "duration":
        result.sort((a, b) => {
          const aDur = parseFloat(a.duration)
          const bDur = parseFloat(b.duration)
          return aDur - bDur
        })
        break
      default:
        // popular - keep original order
        break
    }

    return result
  }, [
    activeCategory,
    searchQuery,
    selectedLanguages,
    selectedSects,
    selectedPriceRange,
    minRating,
    availableNow,
    sortBy,
  ])

  const hasActiveFilters =
    selectedLanguages.length > 0 ||
    selectedSects.length > 0 ||
    selectedPriceRange !== null ||
    minRating > 0 ||
    availableNow

  const clearFilters = () => {
    setSelectedLanguages([])
    setSelectedSects([])
    setSelectedPriceRange(null)
    setMinRating(0)
    setAvailableNow(false)
  }

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    )
  }

  const toggleSect = (sect: string) => {
    setSelectedSects((prev) =>
      prev.includes(sect) ? prev.filter((s) => s !== sect) : [...prev, sect]
    )
  }

  return (
    <section id="services" className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
      <div className="particles" />
      <div className="grid-pattern" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-4 text-sm font-medium text-primary">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                All Spiritual Services
              </span>
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1]">
                <span className="text-primary">Explore</span>{" "}
                <span className="text-primary">Ceremonies</span>
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-2">
                <Filter className="size-4" />
                Filters
                {hasActiveFilters && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {[
                      selectedLanguages.length,
                      selectedSects.length,
                      selectedPriceRange ? 1 : 0,
                      minRating > 0 ? 1 : 0,
                      availableNow ? 1 : 0,
                    ].reduce((a, b) => a + b, 0)}
                  </span>
                )}
              </Button>
              <div className="glass rounded-xl px-4 py-2 flex items-center gap-2">
                <label htmlFor="sort" className="text-sm text-muted-foreground">Sort by:</label>
                <Select value={sortBy} onValueChange={(value) => value && setSortBy(value)}>
                  <SelectTrigger id="sort" className="h-9 w-auto min-w-[160px] glass border-border bg-transparent">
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
            From daily prayers to life&apos;s biggest milestones &mdash; find the perfect Pujari for every occasion
            with transparent pricing and verified experts.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          className="flex flex-wrap gap-2 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <CategoryButton
            label="All Services"
            icon={Sparkles}
            active={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            color="primary"
          />
          {serviceCategories.map((cat) => (
            <CategoryButton
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              active={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
              color={cat.color}
            />
          ))}
        </motion.div>

        {/* Mobile Filters Toggle */}
        <div className="lg:hidden mb-6">
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="size-4" />
            {showFilters ? "Hide Filters" : "Show Filters"}
            {hasActiveFilters && (
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center ml-auto">
                {[
                  selectedLanguages.length,
                  selectedSects.length,
                  selectedPriceRange ? 1 : 0,
                  minRating > 0 ? 1 : 0,
                  availableNow ? 1 : 0,
                ].reduce((a, b) => a + b, 0)}
              </span>
            )}
          </Button>
        </div>

        {/* Main Content Area */}
        <div className="flex lg:hidden">
          {showFilters && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-ink/40" onClick={() => setShowFilters(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-full sm:w-[380px] max-w-[90vw] bg-background shadow-soft glass-strong overflow-y-auto p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading text-xl font-bold">Filters</h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                    <X className="size-5" />
                  </Button>
                </div>
                <FiltersPanel
                  selectedLanguages={selectedLanguages}
                  onToggleLanguage={toggleLanguage}
                  selectedSects={selectedSects}
                  onToggleSect={toggleSect}
                  selectedPriceRange={selectedPriceRange}
                  onSelectPriceRange={setSelectedPriceRange}
                  minRating={minRating}
                  onMinRatingChange={setMinRating}
                  availableNow={availableNow}
                  onAvailableNowChange={setAvailableNow}
                  searchQuery={searchQuery}
                  onSearchChange={handleSearchChange}
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            <div className="glass p-6 rounded-2xl border border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-lg font-semibold">Filters</h2>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
                    <X className="size-3.5" />
                    Clear All
                  </Button>
                )}
              </div>
              <FiltersPanel
                selectedLanguages={selectedLanguages}
                onToggleLanguage={toggleLanguage}
                selectedSects={selectedSects}
                onToggleSect={toggleSect}
                selectedPriceRange={selectedPriceRange}
                onSelectPriceRange={setSelectedPriceRange}
                minRating={minRating}
                onMinRatingChange={setMinRating}
                availableNow={availableNow}
                onAvailableNowChange={setAvailableNow}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
              />
            </div>
          </aside>

          {/* Services List */}
          <div className="w-full">
            {/* View Toggle */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                {filteredServices.length} service{filteredServices.length !== 1 ? "s" : ""} found
              </p>
              <div className="glass rounded-xl p-1 flex items-center gap-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "p-2 rounded-lg transition-all duration-200",
                    viewMode === "grid"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-label="Grid view"
                >
                  <div className="w-5 h-5 grid grid-cols-2 gap-1">
                    <div className="bg-current/50 rounded" />
                    <div className="bg-current/50 rounded" />
                    <div className="bg-current/50 rounded" />
                    <div className="bg-current/50 rounded" />
                  </div>
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-2 rounded-lg transition-all duration-200",
                    viewMode === "list"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-label="List view"
                >
                  <div className="w-5 h-5 flex flex-col gap-1">
                    <div className="h-1 bg-current/50 rounded" />
                    <div className="h-1 bg-current/50 rounded" />
                    <div className="h-1 bg-current/50 rounded" />
                  </div>
                </button>
              </div>
            </div>

            {/* Services Grid/List */}
            <motion.div
              className={cn(
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-4"
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              {filteredServices.length === 0 ? (
                <EmptyState />
              ) : (
                filteredServices.map((service, index) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    index={index}
                    viewMode={viewMode}
                  />
                ))
              )}
            </motion.div>

            {/* Load More */}
            {filteredServices.length > 12 && (
              <motion.div
                className="text-center mt-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <Button size="lg" variant="glass" className="gap-2">
                  Load More Services
                  <Sparkles className="size-4" />
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function CategoryButton({
  label,
  icon: Icon,
  active,
  onClick,
  color,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  onClick: () => void
  color: string
}) {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
        active
          ? cn(toneTint(color), "text-foreground border border-primary/30 shadow-sm")
          : "glass text-muted-foreground hover:text-foreground hover:bg-card border border-border"
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Icon className={cn("size-4", active && toneText(color))} />
      {label}
    </motion.button>
  )
}

function FiltersPanel({
  selectedLanguages,
  onToggleLanguage,
  selectedSects,
  onToggleSect,
  selectedPriceRange,
  onSelectPriceRange,
  minRating,
  onMinRatingChange,
  availableNow,
  onAvailableNowChange,
  searchQuery,
  onSearchChange,
}: {
  selectedLanguages: string[]
  onToggleLanguage: (lang: string) => void
  selectedSects: string[]
  onToggleSect: (sect: string) => void
  selectedPriceRange: { min: number; max: number } | null
  onSelectPriceRange: (range: { min: number; max: number } | null) => void
  minRating: number
  onMinRatingChange: (rating: number) => void
  availableNow: boolean
  onAvailableNowChange: (available: boolean) => void
  searchQuery: string
  onSearchChange: (value: string) => void
}) {
  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label htmlFor="service-search" className="block text-xs font-medium text-muted-foreground mb-2">
          Search Services
        </label>
        <Input
          id="service-search"
          type="search"
          placeholder="Search ceremonies..."
          className="glass border-border"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* Languages */}
      <FilterSection title="Languages" count={selectedLanguages.length}>
        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => (
            <FilterChip
              key={lang}
              label={lang}
              selected={selectedLanguages.includes(lang)}
              onClick={() => onToggleLanguage(lang)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Sects */}
      <FilterSection title="Sects" count={selectedSects.length}>
        <div className="flex flex-wrap gap-2">
          {sects.map((sect) => (
            <FilterChip
              key={sect}
              label={sect}
              selected={selectedSects.includes(sect)}
              onClick={() => onToggleSect(sect)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range" count={selectedPriceRange ? 1 : 0}>
        <div className="space-y-2">
          {priceRanges.map((range) => (
            <label
              key={range.label}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all",
                selectedPriceRange?.min === range.min && selectedPriceRange?.max === range.max
                  ? "bg-primary/10 border border-primary/30"
                  : "glass hover:bg-card border border-border"
              )}
            >
              <Checkbox
                checked={selectedPriceRange?.min === range.min && selectedPriceRange?.max === range.max}
                onCheckedChange={(checked) =>
                  onSelectPriceRange(checked ? { min: range.min, max: range.max } : null)
                }
              >
                <CheckboxIndicator className="size-4" />
              </Checkbox>
              <span className="text-sm font-medium">{range.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Minimum Rating */}
      <FilterSection title="Minimum Rating" count={minRating > 0 ? 1 : 0}>
        <div className="flex items-center gap-4">
          {[1, 2, 3, 4].map((rating) => (
            <button
              key={rating}
              onClick={() => onMinRatingChange(minRating === rating ? 0 : rating)}
              className={cn(
                "flex items-center gap-1 px-3 py-2 rounded-xl transition-all",
                minRating >= rating
                  ? "bg-warning text-white font-semibold"
                  : "glass text-muted-foreground hover:text-foreground"
              )}
            >
              <Star className="size-4 fill-current" />
              <span>{rating}+</span>
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability" count={availableNow ? 1 : 0}>
        <label className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all">
          <Checkbox
            checked={availableNow}
            onCheckedChange={onAvailableNowChange}
          >
            <CheckboxIndicator className="size-4" />
          </Checkbox>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Available Now (Blitz Mode)</span>
            <span className="text-xs text-muted-foreground">Pujaris ready within 3 hours</span>
          </div>
        </label>
      </FilterSection>
    </div>
  )
}

function FilterSection({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm text-foreground">{title}</h3>
        {count > 0 && (
          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function FilterChip({
  label,
  selected,
  onClick,
}: {
  label: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
        selected
          ? "bg-primary/10 text-primary border border-primary/30"
          : "glass text-muted-foreground hover:text-foreground hover:bg-card border border-border"
      )}
    >
      {label}
    </button>
  )
}

function ServiceCard({
  service,
  index,
  viewMode,
}: {
  service: (typeof allServices)[0] & { category: string; categoryLabel: string }
  index: number
  viewMode: "grid" | "list"
}) {
  const IconComponent = service.icon as React.ComponentType<{ className?: string }>

  if (viewMode === "list") {
    return (
      <motion.article
        className="glass group flex items-center gap-6 p-4 rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
      >
        <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
          <IconComponent className="size-8 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-heading text-lg font-semibold text-foreground truncate">{service.name}</h3>
            {service.popular && (
              <span className="px-2 py-0.5 text-xs font-bold bg-warning text-white rounded-full">
                Popular
              </span>
            )}
            <span className="px-2 py-0.5 text-xs text-muted-foreground bg-muted rounded-full">
              {service.categoryLabel}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-2 line-clamp-1">{service.description}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="size-4" />
              {service.duration}
            </span>
            <span className="font-semibold text-foreground text-primary">
              <IndianRupee className="size-4 inline mr-1" />
              {service.price.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
        <Button size="sm" variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary">
          View Details
        </Button>
      </motion.article>
    )
  }

  return (
    <motion.article
      className="glass group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20 hover:-translate-y-1"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Card variant="glass" className="h-full border-border flex flex-col">
        <div className="aspect-square relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-300" />
          <div className="relative z-10 flex items-center justify-center h-full p-6">
            <motion.div
              className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300"
              whileHover={{ rotate: 5 }}
            >
              <IconComponent className="size-10 text-primary" />
            </motion.div>
          </div>
          <div className="absolute top-4 left-4 right-4 flex justify-between">
            {service.popular && (
              <span className="px-3 py-1 text-xs font-bold bg-warning text-white rounded-full">
                Popular
              </span>
            )}
            <span className="px-2 py-1 text-xs text-muted-foreground bg-muted rounded-full">
              {service.categoryLabel}
            </span>
          </div>
        </div>
        <CardContent className="pt-4 pb-2 flex-1 flex flex-col">
          <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{service.name}</h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{service.description}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 pt-4 border-t border-border">
            <span className="flex items-center gap-1">
              <Clock className="size-4" />
              {service.duration}
            </span>
            <span className="font-semibold text-foreground text-primary">
              <IndianRupee className="size-4 inline mr-1" />
              {service.price.toLocaleString("en-IN")}
            </span>
          </div>
          <Button className="w-full" variant="default" size="sm">
            View Details
          </Button>
        </CardContent>
      </Card>
    </motion.article>
  )
}

function EmptyState() {
  return (
    <div className="col-span-full text-center py-20">
      <div className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-6">
        <Search className="size-10 text-muted-foreground/50" />
      </div>
      <h3 className="font-heading text-xl font-semibold text-foreground mb-2">No services found</h3>
      <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms</p>
      <Button variant="outline" onClick={() => {}} className="gap-2">
        <X className="size-4" />
        Clear All Filters
      </Button>
    </div>
  )
}