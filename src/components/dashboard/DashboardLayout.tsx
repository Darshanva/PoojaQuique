"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth/AuthProvider"
import { useNotificationsStore } from "@/lib/notifications-store"
import { Bell, ArrowLeft, LogOut, Menu, Home, ChevronRight, LifeBuoy, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Foliage } from "@/components/ui/foliage"
import { BackButton } from "@/components/ui/BackButton"

interface DashboardLayoutProps {
  children: React.ReactNode
  /** Optional sidebar rendered to the left of the top bar. */
  sidebar?: React.ReactNode
}

const PAGE_LABELS: Record<string, string> = {
  bookings: "Bookings",
  chat: "Messages",
  wallet: "Wallet",
  wishlist: "Wishlist",
  family: "Family Profiles",
  reviews: "Reviews",
  loyalty: "Loyalty",
  referrals: "Referrals & Offers",
  support: "Support",
  settings: "Settings",
  notifications: "Notifications",
  availability: "Availability",
  calendar: "Calendar",
  earnings: "Earnings",
  payouts: "Payouts",
  requests: "Booking Requests",
  services: "Services",
  profile: "Profile",
  users: "Users",
  pujaris: "Pujaris",
  payments: "Payments",
  disputes: "Disputes",
  fraud: "Fraud",
  reports: "Reports",
  content: "Content",
  audit: "Audit Log",
}

function initials(name?: string) {
  if (!name) return "PQ"
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function roleLabel(role?: string) {
  if (role === "pujari") return "Pujari"
  if (role === "admin") return "Administrator"
  if (role === "devotee") return "Devotee"
  return "Member"
}

function portalName(pathname: string, role?: string) {
  const segments = pathname.split("/").filter(Boolean)
  if (segments[1] === "pujari" || role === "pujari") return "Pujari Portal"
  if (segments[1] === "admin" || role === "admin") return "Admin Console"
  return "Devotee Portal"
}

function currentPageLabel(pathname: string) {
  const segments = pathname.split("/").filter(Boolean)
  if (segments.length <= 1) return "Overview"
  if (segments.length === 2 && (segments[1] === "pujari" || segments[1] === "admin")) return "Overview"
  return PAGE_LABELS[segments[segments.length - 1]] ?? "Overview"
}

export function DashboardLayout({ children, sidebar }: DashboardLayoutProps) {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname() || "/dashboard"
  const unread = useNotificationsStore((s) => s.items.filter((i) => !i.read).length)
  const [query, setQuery] = React.useState("")
  const searchRef = React.useRef<HTMLInputElement>(null)

  // Universal back navigation fallback: role-appropriate dashboard home.
  const backFallback =
    user?.role === "pujari" ? "/dashboard/pujari" : user?.role === "admin" ? "/dashboard/admin" : "/dashboard"
  // Only show on dashboard subpages — overview pages already are the fallback target,
  // and a back button there would be a duplicate of the sidebar/breadcrumb navigation.
  const pathSegments = pathname.split("/").filter(Boolean)
  const isOverviewPage =
    pathSegments.length <= 1 ||
    (pathSegments.length === 2 && (pathSegments[1] === "pujari" || pathSegments[1] === "admin"))
  const back = isOverviewPage ? null : (
    <BackButton fallback={backFallback} label="Back" className="shrink-0" />
  )

  // "/" focuses the top-bar search (unless the user is already typing in a field)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return
      }
      e.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const notificationsHref =
    user?.role === "devotee"
      ? "/dashboard/notifications"
      : user?.role === "pujari"
        ? "/dashboard/pujari/requests"
        : "/dashboard/admin"

  const profileHref =
    user?.role === "pujari"
      ? "/dashboard/pujari/profile"
      : user?.role === "admin"
        ? "/dashboard/admin/settings"
        : "/dashboard/profile"

  const handleSignOut = () => {
    // logout() clears state, calls the API, then navigates to /auth/login
    logout()
  }

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const term = query.trim()
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search")
  }

  const portal = portalName(pathname, user?.role)
  const leaf = currentPageLabel(pathname)

  const atmosphere = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Golden-hour temple artwork melts into the warm canvas behind the top of the page */}
      <div className="absolute inset-x-0 top-0 h-[440px]">
        <Image
          src="/hero-temple-sunset-wide.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 78vw, 100vw"
          className="object-cover object-[64%_10%] [mask-image:linear-gradient(to_bottom,black_6%,rgba(0,0,0,0.74)_48%,transparent_94%)]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(102deg,rgba(255,242,229,0.88)_0%,rgba(255,242,229,0.70)_30%,rgba(255,242,229,0.32)_56%,rgba(255,242,229,0.08)_80%,rgba(255,242,229,0)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-b from-transparent via-[rgba(255,242,229,0.40)] to-background dark:via-[#25351F]/40 dark:to-background" />
      </div>
      {/* Reference foliage behind the header's right-side icons */}
      <Foliage side="right" />
      <div className="pattern-jaali absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_65%)]" />
      <div className="absolute -right-32 top-24 size-[440px] rounded-full bg-[radial-gradient(closest-side,rgba(255,177,110,0.25),transparent_72%)]" />
      <div className="absolute -left-40 top-1/3 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(245,215,186,0.45),transparent_72%)]" />
    </div>
  )

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-background text-foreground">
      {atmosphere}
      {sidebar}

      <div className={cn(sidebar && "lg:pl-[272px]", "relative z-10")}>
        <header
          className={cn(
            "sticky top-0 z-30 border-b border-[#D4A853]/25 bg-[#FFF8F0]/95 dark:bg-[#1c2615]/95",
            !sidebar && "border-border"
          )}
        >
          <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            {sidebar ? (
              <>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("pujaquick:open-sidebar"))}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition hover:bg-muted lg:hidden"
                  aria-label="Open menu"
                  aria-controls="dashboard-sidebar"
                >
                  <Menu className="size-5" />
                </button>
                {back}
                <nav
                  aria-label="Breadcrumb"
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-[12.5px] text-muted-foreground sm:gap-2"
                >
                  <Link
                    href="/"
                    className="hidden size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition hover:bg-surface hover:text-primary sm:grid"
                    aria-label="PujaQuick home"
                  >
                    <Home className="size-4" />
                  </Link>
                  <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground/45 sm:block" />
                  <span className="hidden shrink-0 font-medium sm:inline">{portal}</span>
                  <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground/45 sm:block" />
                  <span className="truncate font-heading text-[17px] font-semibold text-foreground sm:text-[15px]">
                    {leaf}
                  </span>
                </nav>
              </>
            ) : (
              <>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Link
                    href="/"
                    className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#FBE7BE] via-[#E7C57C] to-[#C3933F] font-heading text-lg font-bold text-[#25351F] shadow-sm"
                    aria-label="PujaQuick home"
                  >
                    PQ
                  </Link>
                  <div className="min-w-0 leading-tight">
                    <span className="block truncate font-heading text-lg font-bold text-foreground">PujaQuick</span>
                    <span className="block text-xs text-muted-foreground">Dashboard</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                  <Link href="/">
                    <ArrowLeft className="mr-2 size-4" />
                    Back to site
                  </Link>
                </Button>
              </>
            )}

            {/* Global search */}
            <form onSubmit={submitSearch} role="search" className="relative hidden w-52 md:block xl:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bookings, pujaris…"
                aria-label="Search PujaQuick"
                className="h-10 w-full rounded-xl border border-border bg-surface/80 pl-9 pr-11 text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-[#C97858] focus:bg-surface focus:ring-2 focus:ring-[#C97858]/20"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground lg:block">
                /
              </kbd>
            </form>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <Link
                href="/help"
                className="hidden size-10 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground sm:inline-flex"
                aria-label="Help center"
              >
                <LifeBuoy className="size-[18px]" />
              </Link>
              <Link
                href={notificationsHref}
                className="relative inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
              >
                <Bell className="size-[18px]" />
                {unread > 0 ? (
                  <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#C97858] px-1 text-[9.5px] font-bold leading-none text-[#FFF8F0] ring-2 ring-[#FFF8F0] dark:ring-[#1c2615]">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>
              <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-border sm:block" />
              <Link
                href={profileHref}
                className="group flex items-center gap-2.5 rounded-xl p-1 transition hover:bg-muted/70 sm:pr-2"
                aria-label="Open profile"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#34452B] via-[#4A5A3A] to-[#C97858] text-[12px] font-bold text-[#FFF8F0] shadow-[0_8px_16px_-10px_rgba(48,61,37,0.8)] ring-2 ring-[#F5D7BA]/70">
                  {initials(user?.name)}
                </span>
                <span className="hidden text-left leading-tight lg:block">
                  <span className="block max-w-[120px] truncate text-[13px] font-semibold text-foreground">
                    {user?.name || "Devotee"}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">{roleLabel(user?.role)}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-[#C97858]/10 hover:text-[#9C4C30]"
                aria-label="Sign out"
              >
                <LogOut className="size-[18px]" />
              </button>
            </div>
          </div>
          <div className="gold-rule opacity-60" />
        </header>

        <main className="relative z-10 mx-auto w-full min-w-0 max-w-[1400px] px-3 pb-[max(2.5rem,env(safe-area-inset-bottom,0px))] pt-4 sm:px-6 sm:pt-7 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
