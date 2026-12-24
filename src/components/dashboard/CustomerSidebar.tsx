"use client"

import * as React from "react"
import { CalendarDays, Heart, Star, Users, Wallet, Settings as SettingsIcon, Bell, Home, MessageSquare, LifeBuoy, Gift } from "lucide-react"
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
      .then((d: { members?: unknown[] }) => { if (!cancelled && Array.isArray(d.members)) setFamilyCount(d.members.length) })
      .catch(() => null)
    return () => { cancelled = true }
  }, [])

  const completed = bookings.filter((b) => b.status === "completed").length
  const points = completed * 100
  const tier = points >= 1000 ? "Platinum" : points >= 300 ? "Gold" : "Silver"

  const items: DashboardNavItem[] = [
    { href: "/dashboard", label: "Overview", icon: <Home className="size-4" /> },
    { href: "/dashboard/bookings", label: "Bookings", icon: <CalendarDays className="size-4" />, ...(bookings.length > 0 ? { badge: bookings.length } : {}) },
    { href: "/dashboard/chat", label: "Messages", icon: <MessageSquare className="size-4" />, ...(unreadMessages > 0 ? { badge: unreadMessages } : {}) },
    { href: "/dashboard/wallet", label: "Wallet", icon: <Wallet className="size-4" /> },
    { href: "/dashboard/wishlist", label: "Wishlist", icon: <Heart className="size-4" />, ...(wishlistCount > 0 ? { badge: wishlistCount } : {}) },
    { href: "/dashboard/family", label: "Family Profiles", icon: <Users className="size-4" />, ...(familyCount > 0 ? { badge: familyCount } : {}) },
    { href: "/dashboard/reviews", label: "Reviews", icon: <Star className="size-4" /> },
    { href: "/dashboard/loyalty", label: "Loyalty", icon: <Star className="size-4" /> },
    { href: "/dashboard/referrals", label: "Referrals & Offers", icon: <Gift className="size-4" /> },
    { href: "/dashboard/support", label: "Support", icon: <LifeBuoy className="size-4" /> },
    { href: "/dashboard/settings", label: "Settings", icon: <SettingsIcon className="size-4" /> },
    { href: "/dashboard/notifications", label: "Notifications", icon: <Bell className="size-4" />, ...(unreadNotifications > 0 ? { badge: unreadNotifications > 9 ? "9+" : unreadNotifications } : {}) },
  ]

  return (
    <DashboardSidebar
      portalLabel="Devotee portal"
      items={items}
      footer={
        <div className="rounded-xl border border-white/15 bg-white/10 p-4 text-sidebar-accent-foreground">
          <p className="text-[13px] font-semibold">{tier} member</p>
          <p className="text-[11px] text-white/70 mt-0.5">{points >= 1000 ? "Platinum achieved" : `${1000 - points} pts to Platinum`}</p>
        </div>
      }
    />
  )
}
