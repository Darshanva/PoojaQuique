"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BadgeCheck,
  BarChart3,
  Bell,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  CreditCard,
  FileText,
  Fingerprint,
  Flame,
  Gift,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  MessageSquare,
  ScrollText,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore } from "@/lib/bookings-store"
import { useChatStore } from "@/lib/chat-store"
import { useNotificationsStore } from "@/lib/notifications-store"
import { getMyAvailability, refreshMyAvailability, setMyAvailability } from "@/lib/availability"

interface SheetEntry {
  href: string
  label: string
  icon: React.ReactNode
  badge?: number
}

interface TabDef {
  key: string
  label: string
  icon: React.ReactNode
  href?: string
  sheet?: SheetEntry[]
  sheetTitle?: string
  badge?: number
  /** Prefix matches; active when the pathname equals or sits under any of them. */
  matches: string[]
  exact?: boolean
  center?: boolean
}

function isTabActive(pathname: string, tab: TabDef) {
  if (tab.exact) return tab.matches.some((p) => pathname === p)
  return tab.matches.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

function formatBadge(n?: number) {
  if (!n || n <= 0) return null
  return n > 9 ? "9+" : String(n)
}

/** Unread chat count from the (API-hydrated) chat store — same source as the sidebar. */
function useUnreadMessages() {
  const { user } = useAuth()
  return useChatStore((s) => (user ? s.conversations.reduce((sum, c) => sum + (c.unread[user.id] || 0), 0) : 0))
}

function useUnreadNotifications() {
  return useNotificationsStore((s) => s.items.filter((i) => !i.read).length)
}

/** Pujari availability switch for the Schedule sheet (server-backed via lib/availability). */
function AvailabilitySwitch({ userId }: { userId?: string }) {
  const [online, setOnline] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    let cancelled = false
    let timer: number | undefined
    const fetchNow = () => {
      let settled = false
      // Never hang on "Checking availability…" — fall back to the cached value.
      timer = window.setTimeout(() => {
        if (!cancelled && !settled) setOnline(getMyAvailability())
      }, 8000)
      refreshMyAvailability(userId)
        .then((v) => {
          settled = true
          window.clearTimeout(timer)
          if (!cancelled) setOnline(v)
        })
        .catch(() => window.clearTimeout(timer))
    }
    fetchNow()
    const onLocal = () => fetchNow()
    window.addEventListener("pujaquick:availability", onLocal as EventListener)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener("pujaquick:availability", onLocal as EventListener)
    }
  }, [userId])

  const toggle = () => {
    if (online === null) return
    const next = !online
    setOnline(next)
    setMyAvailability(next)
  }

  return (
    <div className="mb-1 flex items-center gap-3 rounded-2xl bg-white/[0.06] px-3.5 py-3 ring-1 ring-white/[0.07]">
      <span
        aria-hidden="true"
        className={cn(
          "size-2.5 shrink-0 rounded-full",
          online ? "animate-pulse bg-emerald-400" : online === false ? "bg-[#F5D7BA]/40" : "bg-[#F5D7BA]/30"
        )}
      />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[13px] font-semibold text-[#FFF8F0]">
          {online === null ? "Checking availability…" : online ? "You are online" : "You are offline"}
        </p>
        <p className="truncate text-[11px] text-[#F5D7BA]/75">
          {online ? "Accepting booking requests" : "Booking requests paused"}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(online)}
        aria-label="Toggle availability"
        disabled={online === null}
        onClick={toggle}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 disabled:opacity-50",
          online ? "bg-gradient-to-r from-[#F7C7A6] to-[#FFB16E]" : "bg-white/15"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1 size-5 rounded-full bg-[#FFF8F0] shadow transition-all duration-200",
            online ? "left-6" : "left-1 bg-[#F5D7BA]/80"
          )}
        />
      </button>
    </div>
  )
}

export function MobileTabBar() {
  const { user, logout } = useAuth()
  const pathname = usePathname() || "/dashboard"
  const [openSheet, setOpenSheet] = React.useState<string | null>(null)
  const [keyboardOpen, setKeyboardOpen] = React.useState(false)

  const unreadMessages = useUnreadMessages()
  const unreadNotifications = useUnreadNotifications()
  const pendingBookings = useBookingsStore((s) => s.bookings.filter((b) => b.status === "pending").length)
  const [familyCount, setFamilyCount] = React.useState(0)
  const [pendingPujaris, setPendingPujaris] = React.useState(0)

  const role = user?.role
  const isDevotee = role === "devotee"
  const isAdmin = role === "admin"

  // Real family-member count for the Profile sheet badge (same API the sidebar uses).
  React.useEffect(() => {
    if (!isDevotee) return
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
  }, [isDevotee])

  // Real unverified-pujari count for the admin Pujaris tab badge; refreshes
  // whenever the admin lands on the Pujaris page (verifications change it).
  React.useEffect(() => {
    if (!isAdmin) return
    let cancelled = false
    fetch("/api/admin/pujaris", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { pujaris?: Array<{ isVerified?: boolean }> }) => {
        if (!cancelled && Array.isArray(d.pujaris)) {
          setPendingPujaris(d.pujaris.filter((p) => !p.isVerified).length)
        }
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [isAdmin, pathname])

  // Close any secondary sheet on navigation (render-phase reset, like DashboardSidebar).
  const [lastPathname, setLastPathname] = React.useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpenSheet(null)
  }

  React.useEffect(() => {
    if (!openSheet) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSheet(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openSheet])

  // Hide the bar while the on-screen keyboard is up so it never overlaps inputs.
  React.useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null
    if (!vv) return
    const onResize = () => setKeyboardOpen(vv.height < window.innerHeight * 0.72)
    vv.addEventListener("resize", onResize)
    return () => vv.removeEventListener("resize", onResize)
  }, [])

  const customerTabs: TabDef[] = [
    { key: "home", label: "Home", icon: <Home className="size-5" strokeWidth={1.9} />, href: "/dashboard", matches: ["/dashboard"], exact: true },
    {
      key: "hub",
      label: "My Puja Hub",
      icon: <Flame className="size-5" strokeWidth={1.9} />,
      href: "/dashboard/my-puja-hub",
      matches: ["/dashboard/my-puja-hub", "/dashboard/bookings", "/dashboard/wallet", "/dashboard/wishlist"],
    },
    {
      key: "explore",
      label: "Explore",
      icon: <Search className="size-5" strokeWidth={1.9} />,
      href: "/search",
      matches: ["/search", "/services", "/booking"],
      center: true,
    },
    {
      key: "messages",
      label: "Messages",
      icon: <MessageSquare className="size-5" strokeWidth={1.9} />,
      href: "/dashboard/chat",
      matches: ["/dashboard/chat"],
      badge: unreadMessages,
    },
    {
      key: "profile",
      label: "Profile",
      icon: <UserRound className="size-5" strokeWidth={1.9} />,
      badge: unreadNotifications,
      sheetTitle: "Profile",
      matches: ["/dashboard/profile", "/dashboard/family", "/dashboard/rewards-reviews", "/dashboard/help-settings", "/dashboard/notifications", "/dashboard/referrals", "/dashboard/reviews", "/dashboard/loyalty", "/dashboard/support", "/dashboard/settings"],
      sheet: [
        { href: "/dashboard/profile", label: "Profile", icon: <UserRound className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/family", label: "Family Members", icon: <Users className="size-[18px]" strokeWidth={1.9} />, badge: familyCount },
        { href: "/dashboard/rewards-reviews", label: "Rewards & Reviews", icon: <Star className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/help-settings", label: "Help & Settings", icon: <LifeBuoy className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/notifications", label: "Notifications", icon: <Bell className="size-[18px]" strokeWidth={1.9} />, badge: unreadNotifications },
        { href: "/dashboard/referrals", label: "Referrals & Offers", icon: <Gift className="size-[18px]" strokeWidth={1.9} /> },
      ],
    },
  ]

  const pujariTabs: TabDef[] = [
    { key: "overview", label: "Overview", icon: <LayoutDashboard className="size-5" strokeWidth={1.9} />, href: "/dashboard/pujari", matches: ["/dashboard/pujari"], exact: true },
    {
      key: "bookings",
      label: "Bookings",
      icon: <CalendarDays className="size-5" strokeWidth={1.9} />,
      href: "/dashboard/pujari/bookings-earnings",
      matches: ["/dashboard/pujari/bookings-earnings", "/dashboard/pujari/requests", "/dashboard/pujari/earnings", "/dashboard/pujari/payouts"],
      badge: pendingBookings,
    },
    {
      key: "schedule",
      label: "Schedule",
      icon: <CalendarClock className="size-5" strokeWidth={1.9} />,
      sheetTitle: "Schedule",
      matches: ["/dashboard/pujari/schedule-availability", "/dashboard/pujari/availability", "/dashboard/pujari/calendar"],
      center: true,
      sheet: [
        { href: "/dashboard/pujari/schedule-availability", label: "Schedule & Availability", icon: <CalendarClock className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/pujari/bookings-earnings", label: "Date-wise Bookings", icon: <CalendarDays className="size-[18px]" strokeWidth={1.9} /> },
      ],
    },
    {
      key: "services",
      label: "Services",
      icon: <Sparkles className="size-5" strokeWidth={1.9} />,
      href: "/dashboard/pujari/services-reputation",
      matches: ["/dashboard/pujari/services-reputation", "/dashboard/pujari/services", "/dashboard/pujari/reviews"],
    },
    {
      key: "profile",
      label: "Profile",
      icon: <UserRound className="size-5" strokeWidth={1.9} />,
      badge: unreadMessages,
      sheetTitle: "Profile",
      matches: ["/dashboard/pujari/profile", "/dashboard/pujari/chat"],
      sheet: [
        { href: "/dashboard/pujari/profile", label: "Profile & Settings", icon: <BadgeCheck className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/pujari/chat", label: "Messages", icon: <MessageSquare className="size-[18px]" strokeWidth={1.9} />, badge: unreadMessages },
      ],
    },
  ]

  const adminTabs: TabDef[] = [
    { key: "overview", label: "Overview", icon: <LayoutDashboard className="size-5" strokeWidth={1.9} />, href: "/dashboard/admin", matches: ["/dashboard/admin"], exact: true },
    {
      key: "pujaris",
      label: "Pujaris",
      icon: <ShieldCheck className="size-5" strokeWidth={1.9} />,
      href: "/dashboard/admin/pujaris",
      matches: ["/dashboard/admin/pujaris"],
      badge: pendingPujaris,
    },
    {
      key: "bookings",
      label: "Bookings",
      icon: <CalendarDays className="size-5" strokeWidth={1.9} />,
      href: "/dashboard/admin/bookings",
      matches: ["/dashboard/admin/bookings"],
      center: true,
    },
    {
      key: "alerts",
      label: "Alerts",
      icon: <ShieldAlert className="size-5" strokeWidth={1.9} />,
      badge: unreadNotifications,
      sheetTitle: "Alerts",
      matches: ["/dashboard/admin/disputes", "/dashboard/admin/fraud", "/dashboard/admin/notifications"],
      sheet: [
        { href: "/dashboard/admin/disputes", label: "Disputes", icon: <ShieldAlert className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/fraud", label: "Fraud Monitoring", icon: <Fingerprint className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/notifications", label: "Notifications", icon: <Bell className="size-[18px]" strokeWidth={1.9} />, badge: unreadNotifications },
      ],
    },
    {
      key: "more",
      label: "More",
      icon: <LayoutGrid className="size-5" strokeWidth={1.9} />,
      sheetTitle: "More",
      matches: ["/dashboard/admin/users", "/dashboard/admin/payments", "/dashboard/admin/reports", "/dashboard/admin/content", "/dashboard/admin/audit", "/dashboard/admin/settings"],
      sheet: [
        { href: "/dashboard/admin/users", label: "Users", icon: <Users className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/reports", label: "Reports & Analytics", icon: <BarChart3 className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/content", label: "Content", icon: <FileText className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/audit", label: "Audit Log", icon: <ScrollText className="size-[18px]" strokeWidth={1.9} /> },
        { href: "/dashboard/admin/settings", label: "Settings", icon: <SettingsIcon className="size-[18px]" strokeWidth={1.9} /> },
      ],
    },
  ]

  // Role from the session hook; if the provider hasn't resolved yet but a
  // role cookie exists, fall back to it so the bar never flashes out.
  const fallbackRole = React.useMemo(() => {
    if (typeof document === "undefined") return null
    const m = document.cookie.match(/(?:^|;\s*)pq_role=([^;]+)/)
    return m ? decodeURIComponent(m[1]) : null
  }, [])
  const effectiveRole = role ?? (fallbackRole === "devotee" || fallbackRole === "pujari" || fallbackRole === "admin" ? fallbackRole : null)
  // The bar is persistent on every authenticated mobile page — including
  // public pages reached from a dashboard (e.g. /search from a pujari
  // profile) — and only yields to the on-screen keyboard.
  const tabs = effectiveRole === "devotee" ? customerTabs : effectiveRole === "pujari" ? pujariTabs : effectiveRole === "admin" ? adminTabs : null
  const activeSheetTab = tabs?.find((t) => t.key === openSheet) ?? null
  if (!tabs || pathname.startsWith("/auth/")) return null

  const bottomOffset = "max(12px, env(safe-area-inset-bottom, 0px))"

  const renderTab = (tab: TabDef) => {
    const active = isTabActive(pathname, tab)
    const sheetOpen = openSheet === tab.key
    // Only one pill morphs open at a time: while a sheet is open, only its tab
    // grows (the route-active tab keeps its peach fill but collapses to icon).
    const morphOpen = openSheet ? sheetOpen : active
    const badgeText = formatBadge(tab.badge)
    const aria = badgeText ? `${tab.label}, ${tab.badge} unread` : tab.label

    const inner = (
      <>
        <span className="relative shrink-0">
          <span
            aria-hidden="true"
            className={cn(
              "grid place-items-center transition-all duration-300",
              tab.center && !morphOpen ? "size-10 rounded-full bg-[#FFB16E]/15 text-[#FFB16E] ring-1 ring-[#FFB16E]/30" : "size-6"
            )}
          >
            {tab.icon}
          </span>
          {badgeText ? (
            <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#C97858] px-1 text-[9px] font-bold leading-none text-[#FFF8F0] ring-2 ring-[#25351F]">
              {badgeText}
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-semibold leading-none opacity-0 transition-all duration-300",
            morphOpen && "ml-1.5 max-w-[8.5rem] opacity-100"
          )}
        >
          {tab.label}
        </span>
        {active ? (
          <span aria-hidden="true" className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[#D4A853]" />
        ) : null}
      </>
    )

    const className = cn(
      "relative flex h-12 min-w-0 basis-0 items-center justify-center rounded-full px-1.5 outline-none transition-all duration-300 sm:px-2",
      "focus-visible:ring-2 focus-visible:ring-[#FFB16E]/70 active:scale-[0.97]",
      active || sheetOpen
        ? "bg-gradient-to-r from-[#F5D7BA] via-[#FFC894] to-[#FFB16E] text-[#25351F] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.65)]"
        : "text-[#F5D7BA]/75 hover:text-[#FFF8F0]"
    )
    // Morph-label: the active tab grows so its label fits; inactive tabs stay icon-only.
    const growStyle = { flexGrow: morphOpen ? 2.8 : 1 }

    if (tab.sheet) {
      return (
        <button
          key={tab.key}
          type="button"
          data-tab={tab.key}
          aria-label={aria}
          aria-haspopup="menu"
          aria-expanded={sheetOpen}
          aria-current={active ? "page" : undefined}
          onClick={() => setOpenSheet(sheetOpen ? null : tab.key)}
          style={growStyle}
          className={className}
        >
          {inner}
        </button>
      )
    }

    return (
      <Link
        key={tab.key}
        href={tab.href!}
        data-tab={tab.key}
        aria-label={aria}
        aria-current={active ? "page" : undefined}
        onClick={() => setOpenSheet(null)}
        style={growStyle}
        className={className}
      >
        {inner}
      </Link>
    )
  }

  return (
    <>
      {openSheet && activeSheetTab?.sheet ? (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[38] bg-[#1C2615]/40 backdrop-blur-[2px] md:hidden"
            onClick={() => setOpenSheet(null)}
          />
          <div
            role="menu"
            aria-label={activeSheetTab.sheetTitle || activeSheetTab.label}
            data-testid="mobile-tab-sheet"
            className="pq-sheet-in fixed inset-x-3 z-[41] mx-auto w-full max-w-md md:hidden"
            style={{ bottom: `calc(${bottomOffset} + 72px)` }}
          >
            <div className="overflow-hidden rounded-[1.75rem] border border-[#D4A853]/25 bg-[linear-gradient(165deg,#36462B_0%,#25351F_55%,#1E2A17_100%)] p-2 shadow-[0_28px_60px_-24px_rgba(20,28,14,0.8)]">
              <div aria-hidden="true" className="mx-auto mb-1.5 mt-1 h-1 w-10 rounded-full bg-[#F5D7BA]/25" />
              <div className="flex items-center justify-between px-2 pb-1 pt-0.5">
                <p className="font-heading text-[15px] font-semibold text-[#FFF8F0]">
                  {activeSheetTab.sheetTitle || activeSheetTab.label}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenSheet(null)}
                  aria-label="Close menu"
                  className="grid size-9 place-items-center rounded-full text-[#F5D7BA]/80 transition hover:bg-white/[0.07] hover:text-[#FFF8F0]"
                >
                  <X className="size-4" />
                </button>
              </div>

              {activeSheetTab.key === "schedule" ? <AvailabilitySwitch userId={user?.id} /> : null}

              <nav aria-label={activeSheetTab.sheetTitle || activeSheetTab.label} className="space-y-0.5">
                {activeSheetTab.sheet.map((entry) => {
                  const entryActive = isTabActive(pathname, { ...entry, matches: [entry.href], exact: false, key: entry.href, label: entry.label, icon: entry.icon })
                  const entryBadge = formatBadge(entry.badge)
                  return (
                    <Link
                      key={entry.href + entry.label}
                      href={entry.href}
                      role="menuitem"
                      aria-current={entryActive ? "page" : undefined}
                      onClick={() => setOpenSheet(null)}
                      className={cn(
                        "flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[13.5px] transition-colors",
                        entryActive
                          ? "bg-gradient-to-r from-[#F5D7BA] via-[#FFC894] to-[#FFB16E] font-semibold text-[#25351F]"
                          : "font-medium text-[#F3E7D8]/85 hover:bg-white/[0.07] hover:text-[#FFF8F0]"
                      )}
                    >
                      <span className={cn("grid size-5 shrink-0 place-items-center", entryActive ? "text-[#9C4C30]" : "text-[#D4A853]/75")}>
                        {entry.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{entry.label}</span>
                      {entryBadge ? (
                        <span
                          className={cn(
                            "min-w-5 rounded-full px-2 py-0.5 text-center text-[10px] font-bold leading-4",
                            entryActive ? "bg-[#25351F] text-[#FFD9B8]" : "bg-white/10 text-[#F5D7BA]"
                          )}
                        >
                          {entryBadge}
                        </span>
                      ) : null}
                      <ChevronRight className={cn("size-4 shrink-0", entryActive ? "text-[#9C4C30]/70" : "text-[#F5D7BA]/35")} />
                    </Link>
                  )
                })}
              </nav>

              <div className="mt-1.5 border-t border-[#D4A853]/15 pt-1.5">
                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 text-[13.5px] font-medium text-[#F3E7D8]/75 transition-colors hover:bg-white/[0.07] hover:text-[#FFF8F0]"
                >
                  <span className="grid size-5 shrink-0 place-items-center text-[#D4A853]/75">
                    <LogOut className="size-[18px]" strokeWidth={1.9} />
                  </span>
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}

      <nav
        aria-label="PujaQuick mobile navigation"
        data-testid="mobile-tab-bar"
        className={cn(
          "fixed inset-x-3 z-40 transition-all duration-300 md:hidden",
          keyboardOpen && "pointer-events-none translate-y-[140%] opacity-0"
        )}
        style={{ bottom: bottomOffset }}
      >
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] border border-[#D4A853]/25 bg-[linear-gradient(165deg,#36462B_0%,#25351F_55%,#1E2A17_100%)] p-1.5 shadow-[0_20px_44px_-18px_rgba(20,28,14,0.65)]">
          <div aria-hidden="true" className="gold-rule absolute inset-x-6 top-0 opacity-50" />
          <div className="flex items-stretch gap-1">{tabs.map(renderTab)}</div>
        </div>
      </nav>
    </>
  )
}
