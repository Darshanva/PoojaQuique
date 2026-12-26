import { emitRealtime, getRealtimeSocket } from "@/lib/realtime"
/**
 * PujaQuick - Pujari Availability (server-backed)
 */

export type AvailabilityStatus = "online" | "offline"

export const AVAILABILITY_CHANNEL = "pujaquick-availability"

let cachedOnline: boolean | null = null
let cacheAt = 0

export function getMyAvailability(): boolean {
  if (cachedOnline !== null && Date.now() - cacheAt < 30_000) return cachedOnline
  return cachedOnline ?? false
}

export function setMyAvailability(online: boolean): void {
  cachedOnline = online
  cacheAt = Date.now()
  void fetch("/api/pujari/availability", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ isOnline: online, acceptingBookings: online }),
  }).catch(() => null)
  emitRealtime("availability:update", { isOnline: online, acceptingBookings: online, at: Date.now() })
}

export async function refreshMyAvailability(userId?: string): Promise<boolean> {
  try {
    const res = await fetch("/api/pujari/availability", { credentials: "include", cache: "no-store" })
    const data = (await res.json()) as { success?: boolean; availability?: Array<{ isOnline?: boolean; acceptingBookings?: boolean; userId?: string }> }
    if (data.success && Array.isArray(data.availability)) {
      // Server returns all pujaris; pick the caller's own row when id is known
      const me = userId ? data.availability.find((a) => a.userId === userId) : undefined
      if (userId && !me) return cachedOnline ?? false
      cachedOnline = Boolean(me?.isOnline)
      cacheAt = Date.now()
      return cachedOnline
    }
  } catch { /* ignore */ }
  return cachedOnline ?? false
}

export function getPujariAvailability(_pujariId: string): boolean {
  return cachedOnline ?? false
}

export function setPujariAvailability(_pujariId: string, online: boolean): void {
  setMyAvailability(online)
}

export function isAcceptingBookings(status: AvailabilityStatus): boolean {
  return status === "online"
}

export function subscribeAvailability(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  let channel: BroadcastChannel | null = null
  try {
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel(AVAILABILITY_CHANNEL)
      channel.onmessage = () => onChange()
    }
  } catch { channel = null }
  const onFocus = () => onChange()
  window.addEventListener("focus", onFocus)
  return () => { channel?.close(); window.removeEventListener("focus", onFocus) }
}

export function getAvailabilitySnapshot(): string {
  return `${cachedOnline ?? "u"}:${cacheAt}`
}
export function getServerAvailabilitySnapshot(): string {
  return "server"
}


let availability_socket_bound = false
if (typeof window !== "undefined" && !availability_socket_bound) {
  availability_socket_bound = true
  const socket = getRealtimeSocket()
  socket?.on("availability:update", (payload: unknown) => {
    const p = payload as { isOnline?: boolean } | null
    if (!p || typeof p.isOnline !== "boolean") return
    cachedOnline = p.isOnline
    cacheAt = Date.now()
    try { window.dispatchEvent(new CustomEvent("pujaquick:availability", { detail: p })) } catch {}
  })
}
