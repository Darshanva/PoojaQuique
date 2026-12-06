/**
 * PujaQuick - Pujari matching registry
 *
 * Instant (Blitz) booking may only match a pujari when ALL of the following
 * are true:
 *   1. Availability == ON      (pujari has not gone offline / unavailable)
 *   2. Verified == true        (background & credentials verified)
 *   3. Active == true          (account is not suspended)
 *   4. Supports request        (offers the requested ceremony)
 *   5. Price/range fits        (optional budget filter)
 */

export type PricingMode = "FIXED" | "RANGE" | "QUOTE"

export interface PujariCandidate {
  id: string
  name: string
  rating: number
  distance: string
  specialties: string[]
  trustScore: number
  verified: boolean
  active: boolean
  supportsInstant: boolean
  services: string[]
  city?: string
  language?: string[]
  experienceYrs?: number
  pricingMode: PricingMode
  fixedPrice?: number
  minPrice?: number
  maxPrice?: number
}

export const PUJARI_POOL: PujariCandidate[] = [
  {
    id: "1",
    name: "Pandit Rajesh Sharma",
    rating: 4.9,
    distance: "2.3 km",
    specialties: ["Ganesh Puja", "Satyanarayan Katha"],
    trustScore: 96,
    verified: true,
    active: true,
    supportsInstant: true,
    services: ["Ganesh Puja", "Satyanarayan Katha", "Lakshmi Puja", "Griha Pravesh"],
    city: "Mumbai",
    language: ["Hindi", "Marathi", "Sanskrit"],
    experienceYrs: 15,
    pricingMode: "RANGE",
    minPrice: 2500,
    maxPrice: 5000,
  },
  {
    id: "2",
    name: "Pandit Venkatesh Iyer",
    rating: 4.8,
    distance: "4.1 km",
    specialties: ["Lakshmi Puja", "Wedding Ceremony"],
    trustScore: 94,
    verified: true,
    active: true,
    supportsInstant: true,
    services: ["Lakshmi Puja", "Wedding Ceremony", "Navagraha Shanti", "Satyanarayan Katha"],
    city: "Mumbai",
    language: ["Hindi", "Tamil", "Sanskrit"],
    experienceYrs: 12,
    pricingMode: "FIXED",
    fixedPrice: 3500,
  },
  {
    id: "3",
    name: "Pandit Amit Patel",
    rating: 4.9,
    distance: "1.8 km",
    specialties: ["Ganesh Puja", "Mundan Ceremony"],
    trustScore: 97,
    verified: true,
    active: true,
    supportsInstant: true,
    services: ["Ganesh Puja", "Mundan Ceremony", "Namkaran Sanskar", "Griha Pravesh"],
    city: "Ahmedabad",
    language: ["Hindi", "Gujarati", "Sanskrit"],
    experienceYrs: 10,
    pricingMode: "QUOTE",
    minPrice: 2000,
    maxPrice: 8000,
  },
]

export function isPoolPujariOnline(id: string): boolean {
  if (typeof window === "undefined") return false
  if (id === "1") {
    const raw = window.localStorage.getItem("pujaquick_availability")
    return raw === null ? true : raw === "1"
  }
  const raw = window.localStorage.getItem(`pujaquick_pujari_availability_${id}`)
  return raw === null ? true : raw === "1"
}

export interface MatchOptions {
  serviceName?: string
  minBudget?: number
  maxBudget?: number
  city?: string
  language?: string
  instantOnly?: boolean
}

function priceMatches(p: PujariCandidate, minBudget?: number, maxBudget?: number) {
  if (minBudget == null && maxBudget == null) return true
  const pMin = p.pricingMode === "FIXED" ? (p.fixedPrice ?? 0) : (p.minPrice ?? 0)
  const pMax = p.pricingMode === "FIXED" ? (p.fixedPrice ?? pMin) : (p.maxPrice ?? pMin)
  if (minBudget != null && pMax < minBudget) return false
  if (maxBudget != null && pMin > maxBudget) return false
  return true
}

export function matchStaticPujaris(serviceName?: string, opts: MatchOptions = {}): PujariCandidate[] {
  return PUJARI_POOL.filter((p) => {
    const serviceOk = !serviceName || p.services.includes(serviceName)
    const cityOk = !opts.city || !p.city || p.city.toLowerCase() === opts.city.toLowerCase()
    const langOk = !opts.language || (p.language || []).map((l) => l.toLowerCase()).includes(opts.language.toLowerCase())
    const instantOk = !opts.instantOnly || p.supportsInstant
    return p.verified && p.active && serviceOk && cityOk && langOk && instantOk && priceMatches(p, opts.minBudget, opts.maxBudget)
  })
}

export function matchAvailablePujaris(serviceName?: string, opts: MatchOptions = {}): PujariCandidate[] {
  return matchStaticPujaris(serviceName, opts).filter((p) => isPoolPujariOnline(p.id))
}

export function hasAvailablePujari(serviceName?: string): boolean {
  return matchAvailablePujaris(serviceName).length > 0
}

export const NO_PUJARI_MESSAGE = "No available pujaris right now."
