"use client"

import * as React from "react"
import { CalendarDays, ClipboardList, Star, Wallet, MessageSquare } from "lucide-react"
import { DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/DashboardSidebar"
import { useBookingsStore } from "@/lib/bookings-store"
import { useChatStore } from "@/lib/chat-store"
import { useAuth } from "@/components/auth/AuthProvider"

export function PujariSidebar() {
  const { user } = useAuth()
  const bookings = useBookingsStore((s) => s.bookings)
  const unreadMessages = useChatStore((s) => (user ? s.conversations.reduce((sum, c) => sum + (c.unread[user.id] || 0), 0) : 0))
  const [profile, setProfile] = React.useState<{ trustScore?: number; isVerified?: boolean; ratingAvg?: number; reviewCount?: number } | null>(null)

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/profile", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { user?: { pujariProfile?: { trustScore?: number; isVerified?: boolean; ratingAvg?: number; reviewCount?: number } | null } }) => {
        if (!cancelled) setProfile(d.user?.pujariProfile ?? null)
      })
      .catch(() => null)
    return () => { cancelled = true }
  }, [])

  const pending = bookings.filter((b) => b.status === "pending").length

  const items: DashboardNavItem[] = [
    { href: "/dashboard/pujari", label: "Overview", icon: <ClipboardList className="size-4" /> },
    { href: "/dashboard/pujari/requests", label: "Booking requests", icon: <ClipboardList className="size-4" />, ...(pending > 0 ? { badge: pending } : {}) },
    { href: "/dashboard/pujari/chat", label: "Messages", icon: <MessageSquare className="size-4" />, ...(unreadMessages > 0 ? { badge: unreadMessages } : {}) },
    { href: "/dashboard/pujari/calendar", label: "Calendar", icon: <CalendarDays className="size-4" /> },
    { href: "/dashboard/pujari/earnings", label: "Earnings", icon: <Wallet className="size-4" /> },
    { href: "/dashboard/pujari/services", label: "Services", icon: <ClipboardList className="size-4" /> },
    { href: "/dashboard/pujari/reviews", label: "Reviews", icon: <Star className="size-4" /> },
    { href: "/dashboard/pujari/payouts", label: "Payouts", icon: <Wallet className="size-4" /> },
    { href: "/dashboard/pujari/profile", label: "Profile", icon: <ClipboardList className="size-4" /> },
    { href: "/dashboard/pujari/availability", label: "Availability", icon: <CalendarDays className="size-4" /> },
  ]

  return (
    <DashboardSidebar
      portalLabel="Pujari portal"
      items={items}
      footer={
        <div className="rounded-xl border border-white/15 bg-white/10 p-4 text-sidebar-accent-foreground">
          <p className="text-[13px] font-semibold">{profile?.isVerified ? "Verified pujari" : "Verification pending"}</p>
          <p className="text-[11px] text-white/70 mt-0.5">
            {profile
              ? `Trust score ${profile.trustScore ?? 0}${profile.reviewCount ? ` · ${profile.ratingAvg ?? 0} ★ (${profile.reviewCount} reviews)` : ""}`
              : "Complete your pujari profile"}
          </p>
        </div>
      }
    />
  )
}
