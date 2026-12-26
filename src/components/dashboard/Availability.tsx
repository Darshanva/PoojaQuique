"use client"

import * as React from "react"
import { onRealtime } from "@/lib/realtime"
import { cn } from "@/lib/utils"
import { Wifi, WifiOff } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useAuth } from "@/components/auth/AuthProvider"
import {
  AVAILABILITY_CHANNEL,
  getMyAvailability,
  refreshMyAvailability,
  setMyAvailability,
  type AvailabilityStatus,
} from "@/lib/availability"

const STATUS_COPY: Record<
  AvailabilityStatus,
  { badge: string; badgeClass: string; heading: string; sub: string; canAccept: boolean }
> = {
  online: {
    badge: "Online · Accepting bookings",
    badgeClass: "bg-success/10 text-success",
    heading: "You are Online / Available",
    sub: "Instant booking requests, emergency bookings and quick bookings are enabled for you.",
    canAccept: true,
  },
  offline: {
    badge: "Offline · Not available",
    badgeClass: "bg-muted text-muted-foreground",
    heading: "You are Offline / Not available",
    sub: "Instant bookings are disabled while you are offline. Quick and emergency booking matching will skip you.",
    canAccept: false,
  },
}

export function Availability({ embedded = false }: { embedded?: boolean } = {}) {
  const { user } = useAuth()
  const [status, setStatus] = React.useState<AvailabilityStatus>("offline")
  const [hydrated, setHydrated] = React.useState(false)

  // Load persisted availability from the server (survives refresh), then subscribe.
  React.useEffect(() => {
    const read = async () => {
      const online = await refreshMyAvailability(user?.id)
      setStatus(online ? "online" : "offline")
      setHydrated(true)
    }
    void read()

    let bc: BroadcastChannel | null = null
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        bc = new BroadcastChannel(AVAILABILITY_CHANNEL)
        bc.onmessage = () => read()
      }
    } catch {
      bc = null
    }

    const onLocal = () => read()
    window.addEventListener("pujaquick:availability", onLocal as EventListener)
    const offSocket = onRealtime("availability:update", () => read())

    return () => {
      bc?.close()
      window.removeEventListener("pujaquick:availability", onLocal as EventListener)
      offSocket()
    }
  }, [])

  const toggle = (next: boolean) => {
    setMyAvailability(next)
    setStatus(next ? "online" : "offline")
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const bc = new BroadcastChannel(AVAILABILITY_CHANNEL)
        bc.postMessage({ type: "availability", online: next, at: Date.now() })
        bc.close()
      }
    } catch {
      /* ignore */
    }
  }

  const copy = STATUS_COPY[status]

  return (
    <div className={cn("rounded-2xl border border-line bg-card p-4 shadow-soft", !embedded && "sm:p-6 max-w-3xl")}>
      <div className={cn("flex items-center justify-between", embedded ? "mb-4" : "mb-5")}>
        <h2 className="text-[15px] font-bold">Availability</h2>
        <span className={`pill ${copy.badgeClass}`}>{copy.badge}</span>
      </div>

      <div className="flex items-center gap-4">
        <span
          className={`relative flex w-11 h-11 rounded-full items-center justify-center ${
            status === "online" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
          }`}
        >
          {status === "online" ? <Wifi className="size-5" /> : <WifiOff className="size-5" />}
          {status === "online" && (
            <span className="absolute inset-0 rounded-full bg-success/20 animate-pulse" />
          )}
        </span>
        <div>
          <p className="text-[16px] font-extrabold tracking-tight text-foreground">{copy.heading}</p>
          <p className="text-[12px] text-muted-foreground mt-0.5">{copy.sub}</p>
        </div>
      </div>

      <div className={cn("flex items-center justify-between rounded-xl border border-line p-4", embedded ? "mt-4" : "mt-6")}>
        <div>
          <p className="text-[14px] font-semibold text-foreground">Accepting bookings</p>
          <p className="text-[12px] text-muted-foreground mt-0.5">
            {status === "online" ? "Instant requests enabled" : "Instant requests disabled"}
          </p>
        </div>
        <Switch
          checked={status === "online"}
          onCheckedChange={(v) => toggle(Boolean(v))}
          aria-label="Toggle availability"
          disabled={!hydrated}
        />
      </div>

      <p className="mt-4 text-[12px] text-muted-foreground">
        {status === "online"
          ? "You can receive instant booking requests, emergency bookings and quick bookings."
          : "You are currently excluded from instant booking, quick booking and emergency booking matching."}
      </p>
    </div>
  )
}
