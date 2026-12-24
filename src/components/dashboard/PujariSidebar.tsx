"use client"

import * as React from "react"
import {
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  Clock3,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react"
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
    return () => {
      cancelled = true
    }
  }, [])

  const pending = bookings.filter((b) => b.status === "pending").length

  const items: DashboardNavItem[] = [
    { href: "/dashboard/pujari", label: "Overview", icon: <ClipboardList className="size-4" /> },
    {
      href: "/dashboard/pujari/requests",
      label: "Booking requests",
      icon: <Sparkles className="size-4" />,
      ...(pending > 0 ? { badge: pending } : {}),
    },
    {
      href: "/dashboard/pujari/chat",
      label: "Messages",
      icon: <MessageSquare className="size-4" />,
      ...(unreadMessages > 0 ? { badge: unreadMessages } : {}),
    },
    { href: "/dashboard/pujari/calendar", label: "Calendar", icon: <CalendarDays className="size-4" /> },
    { href: "/dashboard/pujari/earnings", label: "Earnings", icon: <Wallet className="size-4" /> },
    { href: "/dashboard/pujari/services", label: "Services", icon: <ClipboardList className="size-4" /> },
    { href: "/dashboard/pujari/reviews", label: "Reviews", icon: <Star className="size-4" />, group: "account" },
    { href: "/dashboard/pujari/payouts", label: "Payouts", icon: <Wallet className="size-4" />, group: "account" },
    { href: "/dashboard/pujari/profile", label: "Profile", icon: <BadgeCheck className="size-4" />, group: "account" },
    { href: "/dashboard/pujari/availability", label: "Availability", icon: <Clock3 className="size-4" />, group: "account" },
  ]

  return (
    <DashboardSidebar
      portalLabel="Pujari portal"
      items={items}
      footer={
        <div className="relative overflow-hidden rounded-2xl border border-[#D4A853]/30 bg-[#1D2916]/70 p-4 text-[#FFF8F0]">
          <div aria-hidden="true" className="absolute -right-6 -top-6 size-20 rounded-full bg-[#FFB16E]/15 blur-xl" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4A853]">Partner status</p>
              <ShieldCheck className="size-4 text-[#D4A853]" />
            </div>
            <p className="mt-1 font-heading text-[17px] font-semibold leading-tight">
              {profile?.isVerified ? "Verified Pujari" : "Verification pending"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#F5D7BA]/75">
              {profile
                ? `Trust score ${profile.trustScore ?? 0}${profile.reviewCount ? ` · ${profile.ratingAvg ?? 0} ★ (${profile.reviewCount} reviews)` : ""}`
                : "Complete your pujari profile"}
            </p>
          </div>
        </div>
      }
    />
  )
}
