"use client"

import * as React from "react"
import { emitRealtime, onRealtime } from "@/lib/realtime"

/**
 * useRealtime
 * Provides live-updating data for the dashboards.
 *
 * How it achieves "real time" without a separate backend process:
 * - BroadcastChannel: instantly notifies other open tabs/windows of changes.
 * - A Socket.IO subscription (via onRealtime) for real server events.
 * - A poll interval as a delivery fallback; skipped while the tab is hidden
 *   and deduplicated against in-flight requests to avoid duplicate API calls.
 */

export interface RealtimeOptions<T> {
  /** Initial value shown before the first fetch resolves. */
  initial: T
  /** Optional async loader. If provided, it is called on mount and on each tick. */
  fetcher?: () => Promise<T>
  /** Poll interval in milliseconds. Defaults to 60000. */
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
  const activeRef = React.useRef(true)
  const inFlightRef = React.useRef<Promise<void> | null>(null)

  React.useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  React.useEffect(() => {
    activeRef.current = true
    return () => { activeRef.current = false }
  }, [])

  const refresh = React.useCallback(async () => {
    const fn = fetcherRef.current
    if (!fn) {
      if (activeRef.current) setLastUpdated(new Date())
      return
    }
    // Deduplicate overlapping triggers (poll + socket + cross-tab broadcast).
    if (inFlightRef.current) return inFlightRef.current
    const task = (async () => {
      try {
        const next = await fn()
        if (!activeRef.current) return
        setData(next)
        setError(null)
        setLastUpdated(new Date())
      } catch (e) {
        if (activeRef.current) setError(e instanceof Error ? e.message : "Failed to refresh")
      } finally {
        inFlightRef.current = null
        if (activeRef.current) setLoading(false)
      }
    })()
    inFlightRef.current = task
    return task
  }, [])

  // Initial fetch + visibility-aware polling
  React.useEffect(() => {
    void refresh()
    if (!fetcherRef.current) return

    const id = window.setInterval(() => {
      if (document.hidden) return
      void refresh()
    }, intervalMs)

    return () => window.clearInterval(id)
  }, [refresh, intervalMs])

  // Cross-tab broadcast + socket sync
  React.useEffect(() => {
    let channel: BroadcastChannel | null = null
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        channel = new BroadcastChannel(channelName)
        channel.onmessage = () => { if (!document.hidden) void refresh() }
      }
    } catch {
      channel = null
    }

    const onEvent = () => { if (!document.hidden) void refresh() }
    const offBooking = onRealtime("booking:update", onEvent)
    const offAvailability = onRealtime("availability:update", onEvent)
    const offTracking = onRealtime("tracking:update", onEvent)
    const offChat = onRealtime("chat:message", onEvent)
    const offNotification = onRealtime("notification:new", onEvent)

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
