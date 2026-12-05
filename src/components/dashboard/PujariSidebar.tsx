"use client"

import * as React from "react"
import { CalendarDays, ClipboardList, Star, Wallet, MessageSquare } from "lucide-react"
import { DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/DashboardSidebar"

const items: DashboardNavItem[] = [
  { href: "/dashboard/pujari", label: "Overview", icon: <ClipboardList className="size-4" /> },
  { href: "/dashboard/pujari/requests", label: "Booking requests", icon: <ClipboardList className="size-4" />, badge: "2" },
  { href: "/dashboard/pujari/chat", label: "Messages", icon: <MessageSquare className="size-4" /> },
  { href: "/dashboard/pujari/calendar", label: "Calendar", icon: <CalendarDays className="size-4" /> },
  { href: "/dashboard/pujari/earnings", label: "Earnings", icon: <Wallet className="size-4" /> },
  { href: "/dashboard/pujari/services", label: "Services", icon: <ClipboardList className="size-4" /> },
  { href: "/dashboard/pujari/reviews", label: "Reviews", icon: <Star className="size-4" /> },
  { href: "/dashboard/pujari/payouts", label: "Payouts", icon: <Wallet className="size-4" /> },
  { href: "/dashboard/pujari/profile", label: "Profile", icon: <ClipboardList className="size-4" /> },
  { href: "/dashboard/pujari/availability", label: "Availability", icon: <CalendarDays className="size-4" /> },
]

export function PujariSidebar() {
  return (
    <DashboardSidebar
      portalLabel="Pujari portal"
      items={items}
      footer={
        <div className="rounded-xl bg-primary p-4 text-white">
          <p className="text-[13px] font-semibold">Trust score</p>
          <p className="text-[11px] text-white/70 mt-0.5">Top 5% of pujaris</p>
        </div>
      }
    />
  )
}
