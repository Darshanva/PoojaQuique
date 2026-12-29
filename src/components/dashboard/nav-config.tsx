"use client"

import {
  BarChart3,
  Bell,
  CreditCard,
  FileText,
  Fingerprint,
  Gift,
  Headphones,
  LifeBuoy,
  MessageSquare,
  ScrollText,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  Star,
  Users,
  Wallet,
  Banknote,
} from "lucide-react"
import type { DashboardNavItem } from "@/components/dashboard/DashboardSidebar"
import type { UserRole } from "@/components/auth/AuthProvider"

/**
 * Centralized secondary-navigation configuration.
 *
 * The mobile bottom tab bar (MobileTabBar) owns the PRIMARY destinations per
 * role. The mobile slide-out drawer must contain ONLY the remaining features
 * defined here — never a copy of the desktop sidebar. Desktop/tablet sidebars
 * keep their full item lists in the role sidebar wrappers; this file is the
 * single source of truth for what the drawer shows.
 */
export interface NavBadges {
  notifications?: number
  messages?: number
  family?: number
}

/** Primary tab destinations per role (kept in sync with MobileTabBar) — drawer must exclude these. */
export const PRIMARY_HREFS: Record<UserRole, string[]> = {
  devotee: ["/dashboard", "/dashboard/my-puja-hub", "/dashboard/chat", "/search"],
  pujari: [
    "/dashboard/pujari",
    "/dashboard/pujari/bookings-earnings",
    "/dashboard/pujari/schedule-availability",
    "/dashboard/pujari/services-reputation",
  ],
  admin: ["/dashboard/admin", "/dashboard/admin/pujaris", "/dashboard/admin/bookings"],
}

export function customerSecondary(badges: NavBadges): DashboardNavItem[] {
  return [
    { href: "/dashboard/rewards-reviews", label: "Rewards & Reviews", icon: <Star className="size-4" /> },
    { href: "/dashboard/help-settings", label: "Help & Settings", icon: <LifeBuoy className="size-4" /> },
    {
      href: "/dashboard/family",
      label: "Family Profiles",
      icon: <Users className="size-4" />,
      ...(badges.family ? { badge: badges.family } : {}),
    },
    { href: "/dashboard/support", label: "Support", icon: <Headphones className="size-4" /> },
    {
      href: "/dashboard/notifications",
      label: "Notifications",
      icon: <Bell className="size-4" />,
      group: "account",
      ...(badges.notifications ? { badge: badges.notifications > 9 ? "9+" : badges.notifications } : {}),
    },
    { href: "/dashboard/referrals", label: "Referrals & Offers", icon: <Gift className="size-4" />, group: "account" },
  ]
}

export function pujariSecondary(badges: NavBadges): DashboardNavItem[] {
  return [
    {
      href: "/dashboard/pujari/chat",
      label: "Messages",
      icon: <MessageSquare className="size-4" />,
      ...(badges.messages ? { badge: badges.messages } : {}),
    },
    { href: "/dashboard/pujari/services-reputation#reviews", label: "Reviews", icon: <Star className="size-4" /> },
    { href: "/dashboard/pujari/bookings-earnings#earnings", label: "Earnings", icon: <Wallet className="size-4" /> },
    { href: "/dashboard/pujari/bookings-earnings#payouts", label: "Payouts", icon: <Banknote className="size-4" /> },
    { href: "/dashboard/pujari/profile", label: "Verification", icon: <ShieldCheck className="size-4" /> },
    { href: "/dashboard/pujari/profile", label: "Settings", icon: <SettingsIcon className="size-4" />, group: "account" },
  ]
}

export function adminSecondary(): DashboardNavItem[] {
  return [
    { href: "/dashboard/admin/users", label: "Users", icon: <Users className="size-4" /> },
    { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard className="size-4" /> },
    { href: "/dashboard/admin/disputes", label: "Disputes", icon: <ShieldAlert className="size-4" /> },
    { href: "/dashboard/admin/fraud", label: "Fraud Monitoring", icon: <Fingerprint className="size-4" /> },
    { href: "/dashboard/admin/reports", label: "Reports & Analytics", icon: <BarChart3 className="size-4" /> },
    { href: "/dashboard/admin/content", label: "Content", icon: <FileText className="size-4" /> },
    { href: "/dashboard/admin/audit", label: "Audit Log", icon: <ScrollText className="size-4" /> },
    { href: "/dashboard/admin/settings", label: "Settings", icon: <SettingsIcon className="size-4" />, group: "account" },
  ]
}
