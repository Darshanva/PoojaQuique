"use client"
import { useRouter } from "next/navigation"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Search,
  Filter,
  X,
  MapPin,
  Clock,
  IndianRupee,
  Star,
  List,
  Grid,
  Map,
  MessageSquare,
  Video,
  Shield,
  CheckCircle,
  Sparkles,
  User,
  BookOpen,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toneText, toneTint } from "@/lib/tone"

const mockPujaris = [
  {
    id: 1,
    name: "Pandit Rajesh Sharma",
    image: null,
    rating: 4.9,
    reviews: 234,
    languages: ["Hindi", "English", "Sanskrit"],
    sects: ["Smarta", "Shaiva"],
    priceRange: "₹2,100 - ₹5,500",
    minPrice: 2100,
    maxPrice: 5500,
    distance: "2.3 km",
    specialties: ["Ganesh Puja", "Satyanarayan Katha", "Griha Pravesh", "Navagraha Shanti"],
    experience: "15 years",
    education: "Shastri, Varanasi",
    verified: true,
    trustScore: 96,
    availableNow: true,
    nextAvailable: "Today 2:00 PM",
    location: "Andheri West, Mumbai",
    phone: "+91 98765 43210",
    email: "rajesh.sharma@pujaquick.com",
  },
  {
    id: 2,
    name: "Pandit Venkatesh Iyer",
    image: null,
    rating: 4.8,
    reviews: 189,
    languages: ["Tamil", "English", "Sanskrit", "Hindi"],
    sects: ["Smarta", "Vaishnava"],
    priceRange: "₹3,500 - ₹8,500",
    minPrice: 3500,
    maxPrice: 8500,
    distance: "4.1 km",
    specialties: ["Lakshmi Puja", "Wedding Ceremony", "Navagraha Shanti", "Rudrabhishek"],
    experience: "22 years",
    education: "Veda Pundit, Kanchi",
    verified: true,
    trustScore: 94,
    availableNow: true,
    nextAvailable: "Today 3:30 PM",
    location: "Bandra West, Mumbai",
    phone: "+91 98765 43211",
    email: "venkatesh.iyer@pujaquick.com",
  },
  {
    id: 3,
    name: "Pandit Amit Patel",
    image: null,
    rating: 4.9,
    reviews: 156,
    languages: ["Gujarati", "Hindi", "English", "Sanskrit"],
    sects: ["Shaiva", "Shakta"],
    priceRange: "₹2,800 - ₹6,200",
    minPrice: 2800,
    maxPrice: 6200,
    distance: "1.8 km",
    specialties: ["Ganesh Puja", "Mundan Ceremony", "Namkaran Sanskar", "Vastu Shanti"],
    experience: "12 years",
    education: "Acharya, Somnath",
    verified: true,
    trustScore: 97,
    availableNow: false,
    nextAvailable: "Tomorrow 9:00 AM",
    location: "Dadar, Mumbai",
    phone: "+91 98765 43212",
    email: "amit.patel@pujaquick.com",
  },
  {
    id: 4,
    name: "Pandit Suresh Nair",
    image: null,
    rating: 4.7,
    reviews: 98,
    languages: ["Malayalam", "English", "Hindi", "Sanskrit"],
    sects: ["Smarta", "Ganapatya"],
    priceRange: "₹3,200 - ₹7,800",
    minPrice: 3200,
    maxPrice: 7800,
    distance: "5.2 km",
    specialties: ["Ganesh Puja", "Housewarming", "Bhoomi Puja", "Office Opening"],
    experience: "18 years",
    education: "Shastri, Guruvayur",
    verified: true,
    trustScore: 92,
    availableNow: true,
    nextAvailable: "Today 4:00 PM",
    location: "Powai, Mumbai",
    phone: "+91 98765 43213",
    email: "suresh.nair@pujaquick.com",
  },
  {
    id: 5,
    name: "Pandit Krishnan Subramaniam",
    image: null,
    rating: 4.8,
    reviews: 201,
    languages: ["Tamil", "Telugu", "English", "Sanskrit", "Hindi"],
    sects: ["Vaishnava", "Shaiva"],
    priceRange: "₹4,500 - ₹12,000",
    minPrice: 4500,
    maxPrice: 12000,
    distance: "3.7 km",
    specialties: ["Wedding Ceremony", "Navagraha Shanti", "Kaal Sarp Dosh", "Rudrabhishek"],
    experience: "25 years",
    education: "Veda Pundit, Srirangam",
    verified: true,
    trustScore: 95,
    availableNow: false,
    nextAvailable: "Tomorrow 10:00 AM",
    location: "Juhu, Mumbai",
    phone: "+91 98765 43214",
    email: "krishnan.subramaniam@pujaquick.com",
  },
  {
    id: 6,
    name: "Pandit Ramesh Joshi",
    image: null,
    rating: 4.6,
    reviews: 87,
    languages: ["Marathi", "Hindi", "English", "Sanskrit"],
    sects: ["Smarta", "Shaiva"],
    priceRange: "₹2,500 - ₹5,800",
    minPrice: 2500,
    maxPrice: 5800,
    distance: "1.2 km",
    specialties: ["Satyanarayan Katha", "Griha Pravesh", "Mundan", "Namkaran"],
    experience: "14 years",
    education: "Acharya, Nashik",
    verified: true,
    trustScore: 90,
    availableNow: true,
    nextAvailable: "Today 1:00 PM",
    location: "Thane West, Mumbai",
    phone: "+91 98765 43215",
    email: "ramesh.joshi@pujaquick.com",
  },
  {
    id: 7,
    name: "Pandit Deepak Tiwari",
    image: null,
    rating: 4.9,
    reviews: 312,
    languages: ["Hindi", "English", "Sanskrit", "Bengali"],
    sects: ["Shakta", "Vaishnava"],
    priceRange: "₹3,800 - ₹9,500",
    minPrice: 3800,
    maxPrice: 9500,
    distance: "4.8 km",
    specialties: ["Lakshmi Puja", "Durga Puja", "Kali Puja", "Navagraha Shanti"],
    experience: "20 years",
    education: "Shastri, Kolkata",
    verified: true,
    trustScore: 98,
    availableNow: true,
    nextAvailable: "Today 5:00 PM",
    location: "Borivali West, Mumbai",
    phone: "+91 98765 43216",
    email: "deepak.tiwari@pujaquick.com",
  },
  {
    id: 8,
    name: "Pandit Manoj Kumar",
    image: null,
    rating: 4.7,
    reviews: 134,
    languages: ["Hindi", "English", "Sanskrit", "Punjabi"],
    sects: ["Smarta", "Ganapatya"],
    priceRange: "₹2,200 - ₹4,900",
    minPrice: 2200,
    maxPrice: 4900,
    distance: "0.8 km",
    specialties: ["Ganesh Puja", "Daily Pujas", "Havan", "Vastu Consultation"],
    experience: "16 years",
    education: "Acharya, Haridwar",
    verified: true,
    trustScore: 93,
    availableNow: true,
    nextAvailable: "Today 12:00 PM",
    location: "Goregaon East, Mumbai",
    phone: "+91 98765 43217",
    email: "manoj.kumar@pujaquick.com",
  },
]

const languages = ["Hindi", "English", "Sanskrit", "Tamil", "Telugu", "Bengali", "Marathi", "Gujarati", "Malayalam", "Kannada", "Punjabi"]
const sects = ["Smarta", "Shaiva", "Vaishnava", "Shakta", "Ganapatya", "Kaumara", "Surya"]
const priceRanges = [
  { label: "Under ₹3,000", min: 0, max: 3000 },
  { label: "₹3,000 - ₹5,000", min: 3000, max: 5000 },
  { label: "₹5,000 - ₹10,000", min: 5000, max: 10000 },
  { label: "₹10,000 - ₹20,000", min: 10000, max: 20000 },
  { label: "Above ₹20,000", min: 20000, max: Infinity },
]

export function SearchClient() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedLanguages, setSelectedLanguages] = React.useState<string[]>([])
  const [selectedSects, setSelectedSects] = React.useState<string[]>([])
  const [selectedPriceRange, setSelectedPriceRange] = React.useState<{ min: number; max: number } | null>(null)
  const [minRating, setMinRating] = React.useState(0)
  const [availableNow, setAvailableNow] = React.useState(false)
  const [verifiedOnly, setVerifiedOnly] = React.useState(true)
  const [showFilters, setShowFilters] = React.useState(false)
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = React.useState<"rating" | "distance" | "price-low" | "price-high" | "reviews" | "trust">("rating")
  const [activeTab, setActiveTab] = React.useState<"list" | "map">("list")
  const [selectedPujari, setSelectedPujari] = React.useState<typeof mockPujaris[0] | null>(null)
  const [pujariList, setPujariList] = React.useState<typeof mockPujaris>(mockPujaris)

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/availability", { cache: "no-store", credentials: "include" })
      .then(async (r) => r.json())
      .then((data: { availability?: Array<{ id: string; name?: string; ratingAvg?: number; reviewCount?: number; trustScore?: number; isVerified?: boolean; isOnline?: boolean; city?: string | null; languages?: string[]; specialities?: string[]; experienceYrs?: number; basePrice?: number | null; services?: string[]; serviceRows?: Array<{ fixedPrice?: number | null; minPrice?: number | null; maxPrice?: number | null }> }> }) => {
        if (cancelled || !Array.isArray(data.availability) || data.availability.length === 0) return
        const mapped = data.availability.map((p) => {
          const prices = (p.serviceRows || []).flatMap((sr) => [sr.fixedPrice, sr.minPrice, sr.maxPrice].filter((v): v is number => typeof v === "number"))
          const minPrice = prices.length ? Math.min(...prices) : (p.basePrice || 2000)
          const maxPrice = prices.length ? Math.max(...prices) : (p.basePrice || 8000)
          return {
            id: p.id as unknown as number,
            name: p.name || "Pujari",
            image: null,
            rating: Number(p.ratingAvg || 0) || 4.8,
            reviews: Number(p.reviewCount || 0),
            languages: p.languages || [],
            sects: [] as string[],
            priceRange: "?" + minPrice.toLocaleString("en-IN") + " - ?" + maxPrice.toLocaleString("en-IN"),
            minPrice, maxPrice,
            distance: "?",
            specialties: (p.services && p.services.length ? p.services : (p.specialities || [])),
            experience: p.experienceYrs ? p.experienceYrs + " years" : "Experienced",
            education: "",
            verified: Boolean(p.isVerified),
            trustScore: Number(p.trustScore || 90),
            availableNow: Boolean(p.isOnline),
            nextAvailable: p.isOnline ? "Available now" : "By appointment",
            location: p.city || "India",
            phone: "", email: "",
          }
        })
        setPujariList(mapped as unknown as typeof mockPujaris)
      })
      .catch(() => null)
    return () => { cancelled = true }
  }, [])

  const filteredPujaris = React.useMemo(() => {
    let result = [...pujariList]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.specialties.some((s) => s.toLowerCase().includes(query)) ||
          p.location.toLowerCase().includes(query)
      )
    }

    if (selectedLanguages.length > 0) {
      result = result.filter((p) => selectedLanguages.every((l) => p.languages.includes(l)))
    }

    if (selectedSects.length > 0) {
      result = result.filter((p) => selectedSects.every((s) => p.sects.includes(s)))
    }

    if (selectedPriceRange) {
      result = result.filter(
        (p) => p.minPrice >= selectedPriceRange.min && p.maxPrice <= selectedPriceRange.max
      )
    }

    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating)
    }

    if (availableNow) {
      result = result.filter((p) => p.availableNow)
    }

    if (verifiedOnly) {
      result = result.filter((p) => p.verified)
    }

    // Sort
    switch (sortBy) {
      case "distance":
        result.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
        break
      case "price-low":
        result.sort((a, b) => a.minPrice - b.minPrice)
        break
      case "price-high":
        result.sort((a, b) => b.maxPrice - a.maxPrice)
        break
      case "reviews":
        result.sort((a, b) => b.reviews - a.reviews)
        break
      case "trust":
        result.sort((a, b) => b.trustScore - a.trustScore)
        break
      default:
        result.sort((a, b) => b.rating - a.rating)
    }

    return result
  }, [
    searchQuery,
    selectedLanguages,
    selectedSects,
    selectedPriceRange,
    minRating,
    availableNow,
    verifiedOnly,
    sortBy,
  ])

  const hasActiveFilters =
    selectedLanguages.length > 0 ||
    selectedSects.length > 0 ||
    selectedPriceRange !== null ||
    minRating > 0 ||
    availableNow ||
    !verifiedOnly

  const clearFilters = () => {
    setSelectedLanguages([])
    setSelectedSects([])
    setSelectedPriceRange(null)
    setMinRating(0)
    setAvailableNow(false)
    setVerifiedOnly(true)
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
    <div className="min-h-screen">
      {/* Search Header */}
      <section className="relative py-8 lg:py-12 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="particles" />
        <div className="grid-pattern" />

        <div className="relative z-10 max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-4">
              <span className="text-primary">Find Your</span>{" "}
              <span className="text-primary">Perfect Pujari</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Search verified Pujaris by ceremony, language, location, and more.
              Book instantly with our 3-hour Blitz mode.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            className="max-w-4xl mx-auto mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <div className="glass-strong rounded-2xl p-4 shadow-soft">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search Pujaris, ceremonies, specialties..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-11 h-12 glass border-border focus:border-primary/50"
                  />
                </div>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 gap-2"
                  onClick={() => setShowFilters(!showFilters)}
                >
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
                        !verifiedOnly ? 1 : 0,
                      ].reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Quick Filter Chips */}
          <motion.div
            className="flex flex-wrap justify-center gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <QuickFilterChip
              label="Available Now"
              icon={Sparkles}
              active={availableNow}
              onClick={() => setAvailableNow(!availableNow)}
              color="warning"
            />
            <QuickFilterChip
              label="Verified Only"
              icon={Shield}
              active={verifiedOnly}
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              color="success"
            />
          </motion.div>
        </div>
      </section>

      {/* Mobile Filters */}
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
              verifiedOnly={verifiedOnly}
              onVerifiedOnlyChange={setVerifiedOnly}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>
        </div>
      )}

      {/* Results Section */}
      <section className="py-8 lg:py-12 px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 max-w-7xl mx-auto">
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
                  verifiedOnly={verifiedOnly}
                  onVerifiedOnlyChange={setVerifiedOnly}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              </div>
            </aside>

            {/* Results */}
            <div className="w-full">
              {/* Tab Switcher */}
              <div className="flex items-center justify-between mb-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full lg:w-auto">
                  <TabsList className="glass w-full lg:w-auto justify-center lg:justify-start gap-1 p-1 rounded-xl border border-border">
                    <TabsTrigger value="list" className="px-4 py-2 text-sm">
                      <List className="size-4 mr-2" />
                      List
                    </TabsTrigger>
                    <TabsTrigger value="map" className="px-4 py-2 text-sm">
                      <Map className="size-4 mr-2" />
                      Map
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="list" className="mt-4 animate-in fade-in-0 duration-200">
                    <PujariList
                      pujaris={filteredPujaris}
                      viewMode={viewMode}
                      onSelectPujari={setSelectedPujari}
                    />
                    {filteredPujaris.length === 0 && (
                      <EmptyState />
                    )}
                  </TabsContent>

                  <TabsContent value="map" className="mt-4 animate-in fade-in-0 duration-200">
                    <PujariMap pujaris={filteredPujaris} />
                  </TabsContent>
                </Tabs>

                <div className="flex items-center gap-4 lg:hidden">
                  <Select value={sortBy} onValueChange={(value) => value && setSortBy(value)}>
                    <SelectTrigger className="h-9 w-auto min-w-[160px] glass border-border bg-transparent">
                      <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="distance">Nearest First</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="reviews">Most Reviewed</SelectItem>
                      <SelectItem value="trust">Highest Trust Score</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Desktop Sort */}
              <div className="hidden lg:flex items-center justify-between mb-6">
                <p className="text-sm text-muted-foreground">
                  {filteredPujaris.length} Pujari{filteredPujaris.length !== 1 ? "s" : ""} found
                </p>
                <div className="flex items-center gap-4">
                  <Select value={sortBy} onValueChange={(value) => value && setSortBy(value)}>
                    <SelectTrigger className="h-9 w-auto min-w-[180px] glass border-border bg-transparent">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="distance">Nearest First</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="reviews">Most Reviewed</SelectItem>
                      <SelectItem value="trust">Highest Trust Score</SelectItem>
                    </SelectContent>
                  </Select>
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
                      <Grid className="size-4" />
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
                      <List className="size-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Results Content */}
              {filteredPujaris.length === 0 && activeTab === "list" && (
                <EmptyState />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pujari Detail Modal */}
      {selectedPujari && (
        <PujariDetailModal
          pujari={selectedPujari}
          onClose={() => setSelectedPujari(null)}
        />
      )}
    </div>
  )
}

function QuickFilterChip({
  label,
  icon: Icon,
  active,
  onClick,
  color,
  disabled = false,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  onClick: () => void
  color: string
  disabled?: boolean
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
        active
          ? cn(toneTint(color), "text-foreground border border-primary/30 shadow-sm")
          : "glass text-muted-foreground hover:text-foreground hover:bg-card border border-border",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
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
  verifiedOnly,
  onVerifiedOnlyChange,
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
  verifiedOnly: boolean
  onVerifiedOnlyChange: (verified: boolean) => void
  searchQuery: string
  onSearchChange: (value: string) => void
}) {
  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label htmlFor="pujari-search" className="block text-xs font-medium text-muted-foreground mb-2">
          Search
        </label>
        <Input
          id="pujari-search"
          type="search"
          placeholder="Search Pujaris..."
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
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[11px] text-muted-foreground">Min (?)</span>
              <input
                type="number"
                min={0}
                value={selectedPriceRange?.min ?? ""}
                onChange={(e) => {
                  const min = e.target.value === "" ? 0 : Number(e.target.value)
                  const max = selectedPriceRange?.max ?? 100000
                  onSelectPriceRange(e.target.value === "" && !selectedPriceRange?.max ? null : { min, max })
                }}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-border bg-background text-sm"
                placeholder="0"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-muted-foreground">Max (?)</span>
              <input
                type="number"
                min={0}
                value={selectedPriceRange?.max === Infinity ? "" : (selectedPriceRange?.max ?? "")}
                onChange={(e) => {
                  const max = e.target.value === "" ? Infinity : Number(e.target.value)
                  const min = selectedPriceRange?.min ?? 0
                  onSelectPriceRange(e.target.value === "" && !selectedPriceRange?.min ? null : { min, max })
                }}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-border bg-background text-sm"
                placeholder="Any"
              />
            </label>
          </div>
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

      {/* Verified Only */}
      <FilterSection title="Verification" count={verifiedOnly ? 1 : 0}>
        <label className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all">
          <Checkbox
            checked={verifiedOnly}
            onCheckedChange={onVerifiedOnlyChange}
          >
            <CheckboxIndicator className="size-4" />
          </Checkbox>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Verified Pujaris Only</span>
            <span className="text-xs text-muted-foreground">Background checked & certified</span>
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

function PujariList({
  pujaris,
  viewMode,
  onSelectPujari,
}: {
  pujaris: typeof mockPujaris
  viewMode: "grid" | "list"
  onSelectPujari: (p: typeof mockPujaris[0]) => void
}) {
  if (viewMode === "list") {
    return (
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {pujaris.map((pujari, index) => (
          <PujariListCard key={pujari.id} pujari={pujari} index={index} onClick={onSelectPujari} />
        ))}
      </motion.div>
    )
  }

  return (
    <motion.div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {pujaris.map((pujari, index) => (
        <PujariCard key={pujari.id} pujari={pujari} index={index} onClick={onSelectPujari} />
      ))}
    </motion.div>
  )
}

function PujariCard({
  pujari,
  index,
  onClick,
}: {
  pujari: typeof mockPujaris[0]
  index: number
  onClick: (p: typeof mockPujaris[0]) => void
}) {
  return (
    <motion.article
      className="glass group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20 hover:-translate-y-1 cursor-pointer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onClick={() => onClick(pujari)}
    >
      <Card variant="glass" className="h-full border-border flex flex-col">
        <div className="aspect-video relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-300" />
          <div className="relative z-10 flex items-center justify-center h-full p-6">
            <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
              <User className="size-12 text-primary" />
            </div>
          </div>
          <div className="absolute top-4 left-4 right-4 flex justify-between">
            <Badge variant="secondary" className="text-xs">
              {pujari.distance}
            </Badge>
            {pujari.availableNow && (
              <Badge className="bg-warning text-white font-semibold">
                <Sparkles className="size-3 mr-1" />
                Blitz Ready
              </Badge>
            )}
          </div>
        </div>
        <CardContent className="pt-4 pb-2 flex-1 flex flex-col">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-heading text-lg font-semibold text-foreground">{pujari.name}</h3>
            <div className="flex items-center gap-1">
              <Star className="size-4 fill-warning text-warning" />
              <span className="font-bold text-foreground">{pujari.rating}</span>
              <span className="text-xs text-muted-foreground">({pujari.reviews})</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-2">{pujari.location}</p>
          <p className="text-sm text-muted-foreground mb-3">{pujari.experience} • {pujari.education}</p>
          <div className="flex flex-wrap gap-1 mb-4">
            {pujari.specialties.slice(0, 3).map((spec) => (
              <Badge key={spec} variant="secondary" className="text-xs px-2 py-0.5">
                {spec}
              </Badge>
            ))}
            {pujari.specialties.length > 3 && (
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                +{pujari.specialties.length - 3} more
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
            <div>
              <p className="font-heading text-lg font-bold text-primary">{pujari.priceRange}</p>
              <p className="text-xs text-muted-foreground">Starting price</p>
            </div>
            <div className="flex items-center gap-1">
              <Shield className={cn("size-4", pujari.trustScore >= 95 ? "text-success" : "text-primary")} />
              <span className="text-sm font-semibold">{pujari.trustScore}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  )
}

function PujariListCard({
  pujari,
  index,
  onClick,
}: {
  pujari: typeof mockPujaris[0]
  index: number
  onClick: (p: typeof mockPujaris[0]) => void
}) {
  return (
    <motion.article
      className="glass group flex items-center gap-6 p-4 rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20 cursor-pointer"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onClick={() => onClick(pujari)}
    >
      <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
        <User className="size-10 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <h3 className="font-heading text-lg font-semibold text-foreground truncate">{pujari.name}</h3>
          <div className="flex items-center gap-1">
            <Star className="size-4 fill-warning text-warning" />
            <span className="font-bold text-foreground">{pujari.rating}</span>
            <span className="text-xs text-muted-foreground">({pujari.reviews})</span>
          </div>
          {pujari.verified && (
            <Badge variant="secondary" className="text-xs">
              <CheckCircle className="size-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground mb-2">{pujari.location} • {pujari.distance}</p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
          <span className="flex items-center gap-1">
            <Clock className="size-4" />
            {pujari.experience}
          </span>
          <span className="flex items-center gap-1">
            <IndianRupee className="size-4" />
            {pujari.priceRange}
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {pujari.specialties.slice(0, 4).map((spec) => (
            <Badge key={spec} variant="secondary" className="text-xs px-2 py-0.5">
              {spec}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="text-right">
          <p className="font-heading text-lg font-bold text-primary">{pujari.priceRange.split(" - ")[0]}</p>
          <p className="text-xs text-muted-foreground">Starting</p>
        </div>
        <div className="flex items-center gap-1 text-sm font-semibold">
          <Shield className={cn("size-4", pujari.trustScore >= 95 ? "text-success" : "text-primary")} />
          <span>{pujari.trustScore}%</span>
        </div>
        {pujari.availableNow && (
          <Badge className="bg-warning text-white font-semibold">
            <Sparkles className="size-3 mr-1" />
            Blitz Ready
          </Badge>
        )}
      </div>
    </motion.article>
  )
}

function PujariMap({
  pujaris,
}: {
  pujaris: typeof mockPujaris
}) {
  const router = useRouter()
  const grouped = React.useMemo(() => {
    const byLocation: Record<string, typeof mockPujaris> = {}
    for (const p of pujaris) {
      const key = p.location
      if (!byLocation[key]) byLocation[key] = []
      byLocation[key].push(p)
    }
    return Object.entries(byLocation).sort((a, b) => b[1].length - a[1].length)
  }, [pujaris])

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-heading text-xl font-semibold text-foreground">Pujaris by location</h3>
          <p className="text-sm text-muted-foreground">{pujaris.length} pujari{pujaris.length === 1 ? "" : "s"} across {grouped.length} location{grouped.length === 1 ? "" : "s"}</p>
        </div>
        <Badge variant="secondary" className="gap-1"><MapPin className="size-3" />Live availability</Badge>
      </div>
      {grouped.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">No pujaris match the current filters.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {grouped.map(([location, items]) => (
            <div key={location} className="rounded-xl border border-line bg-canvas p-4">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className="font-medium text-foreground flex items-center gap-1.5"><MapPin className="size-4 text-primary" />{location}</p>
                  <p className="text-xs text-muted-foreground">{items.length} available</p>
                </div>
              </div>
              <div className="space-y-2">
                {items.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface border border-line px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{p.distance} · ★ {p.rating} · {p.priceRange}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => router.push(`/pujari/${p.id}`)}>View</Button>
                      <Button size="sm" className="h-7 px-2 text-xs" onClick={() => router.push(`/booking?pujariId=${p.id}`)}>Book</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <motion.div
      className="col-span-full text-center py-20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="w-24 h-24 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-6">
        <Search className="size-12 text-muted-foreground/50" />
      </div>
      <h3 className="font-heading text-xl font-semibold text-foreground mb-2">No Pujaris found</h3>
      <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms</p>
    </motion.div>
  )
}

function PujariDetailModal({
  pujari,
  onClose,
}: {
  pujari: typeof mockPujaris[0]
  onClose: () => void
}) {
  const router = useRouter()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-strong rounded-3xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="font-heading text-xl font-bold">{pujari.name}</h2>
            <p className="text-sm text-muted-foreground">{pujari.location} • {pujari.distance}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl glass hover:bg-card transition-all">
            <X className="size-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Profile */}
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center">
              <User className="size-12 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-heading text-xl font-bold">{pujari.name}</h3>
                {pujari.verified && (
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle className="size-3" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-3">{pujari.location} • {pujari.distance}</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="size-4 fill-warning text-warning" />
                  <span className="font-bold">{pujari.rating}</span>
                  <span className="text-muted-foreground">({pujari.reviews} reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <Shield className={cn("size-4", pujari.trustScore >= 95 ? "text-success" : "text-primary")} />
                  <span className="font-semibold">{pujari.trustScore}% Trust</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <StatBox label="Experience" value={pujari.experience} icon={Clock} />
            <StatBox label="Education" value={pujari.education} icon={BookOpen} />
            <StatBox label="Languages" value={pujari.languages.length} icon={MessageSquare} />
          </div>

          {/* Specialties */}
          <div>
            <h4 className="font-heading font-semibold mb-3">Specialties</h4>
            <div className="flex flex-wrap gap-2">
              {pujari.specialties.map((spec) => (
                <Badge key={spec} variant="secondary" className="px-3 py-1.5">
                  {spec}
                </Badge>
              ))}
            </div>
          </div>

          {/* Languages & Sects */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h4 className="font-heading font-semibold mb-2">Languages</h4>
              <div className="flex flex-wrap gap-1.5">
                {pujari.languages.map((lang) => (
                  <Badge key={lang} variant="outline" className="text-xs">
                    {lang}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-heading font-semibold mb-2">Sects</h4>
              <div className="flex flex-wrap gap-1.5">
                {pujari.sects.map((sect) => (
                  <Badge key={sect} variant="outline" className="text-xs">
                    {sect}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="glass p-4 rounded-2xl border border-primary/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Price Range</p>
                <p className="font-heading text-2xl font-bold text-primary">{pujari.priceRange}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Next Available</p>
                <p className="font-semibold text-foreground">{pujari.nextAvailable}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button className="flex-1 shadow-sm" onClick={() => { onClose(); router.push("/booking?pujariId=" + String(pujari.id) + (pujari.specialties?.[0] ? "&service=" + encodeURIComponent(pujari.specialties[0]) : "")); }}>
              <Sparkles className="size-4 mr-2" />
              Book Now
            </Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={() => router.push("/dashboard/chat?with=" + String(pujari.id) + "&name=" + encodeURIComponent(pujari.name))}><MessageSquare className="size-4" />Chat</Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={() => router.push("/dashboard/chat?with=" + String(pujari.id) + "&name=" + encodeURIComponent(pujari.name))}><Video className="size-4" />Video Call</Button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function StatBox({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="glass p-4 rounded-xl text-center border border-border">
      <Icon className="size-6 text-primary mx-auto mb-2" />
      <p className="font-heading text-lg font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}