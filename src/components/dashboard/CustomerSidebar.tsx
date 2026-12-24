"use client"

import * as React from "react"
import {
  CalendarDays,
  Crown,
  Gift,
  Heart,
  Home,
  LifeBuoy,
  MessageSquare,
  Settings as SettingsIcon,
  Bell,
  Star,
  Users,
  Wallet,
} from "lucide-react"
import { DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/DashboardSidebar"
import { useBookingsStore } from "@/lib/bookings-store"
import { useNotificationsStore } from "@/lib/notifications-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import { useChatStore } from "@/lib/chat-store"
import { useAuth } from "@/components/auth/AuthProvider"

export function CustomerSidebar() {
  const { user } = useAuth()
  const bookings = useBookingsStore((s) => s.bookings)
  const unreadNotifications = useNotificationsStore((s) => s.items.filter((i) => !i.read).length)
  const wishlistCount = useWishlistStore((s) => s.items.length)
  const unreadMessages = useChatStore((s) => (user ? s.conversations.reduce((sum, c) => sum + (c.unread[user.id] || 0), 0) : 0))
  const [familyCount, setFamilyCount] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/family", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { members?: unknown[] }) => {
        if (!cancelled && Array.isArray(d.members)) setFamilyCount(d.members.length)
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [])

  const completed = bookings.filter((b) => b.status === "completed").length
  const points = completed * 100
  const tier = points >= 1000 ? "Platinum" : points >= 300 ? "Gold" : "Silver"
  const progress = Math.min(100, Math.round((points / 1000) * 100))

  const items: DashboardNavItem[] = [
    { href: "/dashboard", label: "Overview", icon: <Home className="size-4" /> },
    {
      href: "/dashboard/bookings",
      label: "Bookings",
      icon: <CalendarDays className="size-4" />,
      ...(bookings.length > 0 ? { badge: bookings.length } : {}),
    },
    {
      href: "/dashboard/chat",
      label: "Messages",
      icon: <MessageSquare className="size-4" />,
      ...(unreadMessages > 0 ? { badge: unreadMessages } : {}),
    },
    { href: "/dashboard/wallet", label: "Wallet", icon: <Wallet className="size-4" /> },
    {
      href: "/dashboard/wishlist",
      label: "Wishlist",
      icon: <Heart className="size-4" />,
      ...(wishlistCount > 0 ? { badge: wishlistCount } : {}),
    },
    {
      href: "/dashboard/family",
      label: "Family Profiles",
      icon: <Users className="size-4" />,
      ...(familyCount > 0 ? { badge: familyCount } : {}),
    },
    { href: "/dashboard/reviews", label: "Reviews", icon: <Star className="size-4" />, group: "account" },
    { href: "/dashboard/loyalty", label: "Loyalty", icon: <Crown className="size-4" />, group: "account" },
    { href: "/dashboard/referrals", label: "Referrals & Offers", icon: <Gift className="size-4" />, group: "account" },
    { href: "/dashboard/support", label: "Support", icon: <LifeBuoy className="size-4" />, group: "account" },
    { href: "/dashboard/settings", label: "Settings", icon: <SettingsIcon className="size-4" />, group: "account" },
    {
      href: "/dashboard/notifications",
      label: "Notifications",
      icon: <Bell className="size-4" />,
      group: "account",
      ...(unreadNotifications > 0 ? { badge: unreadNotifications > 9 ? "9+" : unreadNotifications } : {}),
    },
  ]

  return (
    <DashboardSidebar
      portalLabel="Devotee portal"
      items={items}
      footer={
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFC48A] via-[#F3A877] to-[#C97858] p-4 text-[#25351F] shadow-[0_18px_34px_-18px_rgba(0,0,0,0.65)]">
          <div aria-hidden="true" className="absolute -right-7 -top-8 size-24 rounded-full border border-white/35 bg-white/15" />
          <div aria-hidden="true" className="absolute -bottom-10 -left-6 size-24 rounded-full bg-[#25351F]/10" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5B3A25]">Member privileges</p>
              <Crown className="size-4 text-[#5B3A25]" />
            </div>
            <p className="mt-1 font-heading text-[18px] font-bold leading-tight">{tier} member</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#25351F]/15">
              <div className="h-full rounded-full bg-[#25351F]" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-[11px] font-semibold text-[#3E2A1D]/90">
              {points.toLocaleString("en-IN")} pts · {points >= 1000 ? "Platinum unlocked" : `${1000 - points} pts to Platinum`}
            </p>
          </div>
        </div>
      }
    />
  )
}
