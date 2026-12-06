"use client"

import * as React from "react"
import { emitRealtime, onRealtime } from "@/lib/realtime"

/**
 * useRealtime
 * Provides live-updating data for the dashboards.
 *
 * How it achieves "real time" without a separate backend process:
 * - BroadcastChannel: instantly notifies other open tabs/windows of changes.
 * - storage events: fallback cross-tab sync.
 * - A poll interval: keeps numbers fresh and is the hook point for a real
 *   API/websocket later (swap `fetcher` for a fetch/WebSocket subscription).
 *
 * To wire a real backend, pass a `fetcher` that calls your API route; the hook
 * will re-run it on the interval and whenever a broadcast occurs.
 */

export interface RealtimeOptions<T> {
  /** Initial value shown before the first fetch resolves. */
  initial: T
  /** Optional async loader. If provided, it is called on mount and on each tick. */
  fetcher?: () => Promise<T>
  /** Poll interval in milliseconds. Defaults to 15000. */
  intervalMs?: number
  /** BroadcastChannel name to listen on for cross-tab updates. */
  channelName?: string
}

export function useRealtime<T>({
  initial,
  fetcher,
  intervalMs = 60000,
  channelName = "pujaquick-realtime",
}: RealtimeOptions<T>) {
  const [data, setData] = React.useState<T>(initial)
  const [loading, setLoading] = React.useState<boolean>(Boolean(fetcher))
  const [error, setError] = React.useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = React.useState<Date>(() => new Date())
  const fetcherRef = React.useRef(fetcher)

  React.useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  const refresh = React.useCallback(async () => {
    const fn = fetcherRef.current
    if (!fn) {
      setLastUpdated(new Date())
      return
    }
    try {
      const next = await fn()
      setData(next)
      setError(null)
      setLastUpdated(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refresh")
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial fetch + polling
  React.useEffect(() => {
    let cancelled = false
    void refresh()

    if (!fetcherRef.current) return () => { cancelled = true }

    const id = window.setInterval(() => {
      if (!cancelled) void refresh()
    }, intervalMs)

    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [refresh, intervalMs])

  // Cross-tab broadcast + socket sync
  React.useEffect(() => {
    let channel: BroadcastChannel | null = null
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        channel = new BroadcastChannel(channelName)
        channel.onmessage = () => void refresh()
      }
    } catch {
      channel = null
    }

    const offBooking = onRealtime("booking:update", () => void refresh())
    const offAvailability = onRealtime("availability:update", () => void refresh())
    const offTracking = onRealtime("tracking:update", () => void refresh())
    const offChat = onRealtime("chat:message", () => void refresh())
    const offNotification = onRealtime("notification:new", () => void refresh())

    return () => {
      channel?.close()
      offBooking(); offAvailability(); offTracking(); offChat(); offNotification()
    }
  }, [channelName, refresh])

  /**
   * Broadcast a change so every open dashboard refreshes immediately.
   * Call this after a mutation (accept booking, payout, etc.).
   */
  const broadcast = React.useCallback(() => {
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const ch = new BroadcastChannel(channelName)
        ch.postMessage({ type: "refresh", at: Date.now() })
        ch.close()
      }
      emitRealtime("booking:update", { channel: channelName, at: Date.now() })
    } catch {
      /* ignore */
    }
    void refresh()
  }, [channelName, refresh])

  return { data, setData, loading, error, lastUpdated, refresh, broadcast }
}
