"use client"

import * as React from "react"
import { CalendarDays, Heart, Star, Users, Wallet, Settings as SettingsIcon, Bell, Home, MessageSquare, LifeBuoy, Gift } from "lucide-react"
import { DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/DashboardSidebar"

const items: DashboardNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: <Home className="size-4" /> },
  { href: "/dashboard/bookings", label: "Bookings", icon: <CalendarDays className="size-4" />, badge: "3" },
  { href: "/dashboard/chat", label: "Messages", icon: <MessageSquare className="size-4" /> },
  { href: "/dashboard/wallet", label: "Wallet", icon: <Wallet className="size-4" /> },
  { href: "/dashboard/wishlist", label: "Wishlist", icon: <Heart className="size-4" /> },
  { href: "/dashboard/family", label: "Family Profiles", icon: <Users className="size-4" /> },
  { href: "/dashboard/reviews", label: "Reviews", icon: <Star className="size-4" /> },
  { href: "/dashboard/loyalty", label: "Loyalty", icon: <Star className="size-4" /> },
  { href: "/dashboard/referrals", label: "Referrals & Offers", icon: <Gift className="size-4" /> },
  { href: "/dashboard/support", label: "Support", icon: <LifeBuoy className="size-4" /> },
  { href: "/dashboard/settings", label: "Settings", icon: <SettingsIcon className="size-4" /> },
  { href: "/dashboard/notifications", label: "Notifications", icon: <Bell className="size-4" />, badge: "3" },
]

export function CustomerSidebar() {
  return (
    <DashboardSidebar
      portalLabel="Devotee portal"
      items={items}
      footer={
        <div className="rounded-xl bg-primary p-4 text-white">
          <p className="text-[13px] font-semibold">Gold member</p>
          <p className="text-[11px] text-white/70 mt-0.5">550 pts to Platinum</p>
        </div>
      }
    />
  )
}
