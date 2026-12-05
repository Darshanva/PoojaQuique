/**
 * PujaQuick — Pujari Availability Store
 *
 * Single source of truth for a pujari's availability state.
 *
 * State:
 *  - online === true  → "ONLINE" / "AVAILABLE" / "ACCEPTING BOOKINGS"
 *      The pujari can receive instant booking requests, emergency bookings
 *      and quick bookings.
 *  - online === false → "OFFLINE" / "NOT AVAILABLE"
 *      The pujari is outside / travelling / busy / unavailable. No instant
 *      bookings, excluded from available-pujari lists, quick booking and
 *      emergency booking matching.
 */

export type AvailabilityStatus = "online" | "offline"

const MY_KEY = "pujaquick_availability"
const PREFIX = "pujaquick_pujari_availability_"

export function getMyAvailability(): boolean {
  if (typeof window === "undefined") return false
  const raw = window.localStorage.getItem(MY_KEY)
  if (raw === null) return false
  return raw === "1"
}

export function setMyAvailability(online: boolean): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(MY_KEY, online ? "1" : "0")
}

export function getPujariAvailability(pujariId: string): boolean {
  if (typeof window === "undefined") return false
  const raw = window.localStorage.getItem(`${PREFIX}${pujariId}`)
  if (raw === null) return false
  return raw === "1"
}

export function setPujariAvailability(pujariId: string, online: boolean): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(`${PREFIX}${pujariId}`, online ? "1" : "0")
}

export function isAcceptingBookings(status: AvailabilityStatus): boolean {
  return status === "online"
}

/** Realtime channel name used for cross-tab availability updates. */
export const AVAILABILITY_CHANNEL = "pujaquick-availability"

/**
 * Subscribe to availability changes from other tabs/windows.
 * Safe to use with React's useSyncExternalStore.
 */
export function subscribeAvailability(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {}

  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith("pujaquick_")) onChange()
  }
  window.addEventListener("storage", onStorage)

  let channel: BroadcastChannel | null = null
  try {
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel(AVAILABILITY_CHANNEL)
      channel.onmessage = () => onChange()
    }
  } catch {
    channel = null
  }

  return () => {
    window.removeEventListener("storage", onStorage)
    channel?.close()
  }
}

/** Stable snapshot string for useSyncExternalStore. */
export function getAvailabilitySnapshot(): string {
  if (typeof window === "undefined") return ""
  const keys = [
    MY_KEY,
    `${PREFIX}1`,
    `${PREFIX}2`,
    `${PREFIX}3`,
  ]
  return keys
    .map((key) => `${key}:${window.localStorage.getItem(key) ?? ""}`)
    .join("|")
}

/** Server / hydration snapshot — empty so client data is read after hydration. */
export function getServerAvailabilitySnapshot(): string {
  return ""
}
