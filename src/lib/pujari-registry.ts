/**
 * PujaQuick — Pujari matching registry
 *
 * Instant (Blitz) booking may only match a pujari when ALL of the following
 * are true:
 *   1. Availability == ON      (pujari has not gone offline / unavailable)
 *   2. Verified == true        (background & credentials verified)
 *   3. Active == true          (account is not suspended)
 *   4. Supports request        (offers the requested ceremony)
 *
 * If no pujari satisfies every rule, callers must show
 * "No available pujaris right now."
 */

export interface PujariCandidate {
  id: string
  name: string
  rating: number
  distance: string
  specialties: string[]
  trustScore: number
  verified: boolean
  active: boolean
  /** Whether this pujari accepts instant/Blitz requests at all. */
  supportsInstant: boolean
  /** Ceremonies this pujari can perform (used for service matching). */
  services: string[]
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
  },
]

/**
 * Availability is ON unless explicitly toggled offline.
 * The signed-in demo pujari maps to pool id "1" and writes the shared
 * `pujaquick_availability` key from the Availability screen.
 */
export function isPoolPujariOnline(id: string): boolean {
  if (typeof window === "undefined") return false
  if (id === "1") {
    const raw = window.localStorage.getItem("pujaquick_availability")
    return raw === null ? true : raw === "1"
  }
  const raw = window.localStorage.getItem(`pujaquick_pujari_availability_${id}`)
  return raw === null ? true : raw === "1"
}

/** Static rules that can be evaluated without browser storage. */
export function matchStaticPujaris(serviceName?: string): PujariCandidate[] {
  return PUJARI_POOL.filter((p) => {
    const serviceOk = !serviceName || p.services.includes(serviceName)
    return p.verified && p.active && p.supportsInstant && serviceOk
  })
}

/** Return only pujaris that satisfy every instant-booking rule, including live availability. */
export function matchAvailablePujaris(serviceName?: string): PujariCandidate[] {
  return matchStaticPujaris(serviceName).filter((p) => isPoolPujariOnline(p.id))
}

export function hasAvailablePujari(serviceName?: string): boolean {
  return matchAvailablePujaris(serviceName).length > 0
}

/** Standard copy shown whenever no pujari satisfies the matching rules. */
export const NO_PUJARI_MESSAGE = "No available pujaris right now."
