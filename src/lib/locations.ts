export const SERVICE_CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
] as const

export type ServiceCity = (typeof SERVICE_CITIES)[number]

export const DEFAULT_CITY: ServiceCity = "Mumbai"

export function normalizeCity(value?: string | null): string {
  if (!value) return DEFAULT_CITY
  const found = SERVICE_CITIES.find((c) => c.toLowerCase() === value.toLowerCase())
  return found ?? value
}
