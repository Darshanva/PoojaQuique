/**
 * PujaQuick - shared pujari constants.
 * Real pujari/service data comes from PostgreSQL via Prisma APIs
 * (/api/pujari/availability, /api/pujari/services, /api/services).
 * There is intentionally no static pujari pool in the codebase.
 */

export type PricingMode = "FIXED" | "RANGE" | "QUOTE"

export const NO_PUJARI_MESSAGE = "No available pujaris right now."
