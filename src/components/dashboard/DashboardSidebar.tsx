"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthProvider"
import { Search, X, LogOut, Flame } from "lucide-react"
import { Foliage } from "@/components/ui/foliage"
import { useTabletSidebar } from "@/components/dashboard/tablet-sidebar"

export interface DashboardNavItem {
  /** Route the item links to, e.g. /dashboard/bookings */
  href: string
  /** Visible label */
  label: string
  /** Lucide icon node */
  icon?: React.ReactNode
  /** Optional badge, e.g. pending request count */
  badge?: string | number
  /** Sidebar section: primary "Menu" (default) or "Account" */
  group?: "menu" | "account"
}

interface DashboardSidebarProps {
  items: DashboardNavItem[]
  /**
   * Mobile secondary-drawer items (features NOT already in the bottom tab bar).
   * When provided, the <768px drawer renders these instead of the full list.
   */
  drawerItems?: DashboardNavItem[]
  /** Portal name shown under the brand, e.g. "Devotee portal" */
  portalLabel: string
  /** Optional footer content (e.g. loyalty card) */
  footer?: React.ReactNode
}

/** Portal roots are exact matches only — otherwise "Overview" would highlight on every subpage. */
const EXACT_ROUTES = new Set(["/dashboard", "/dashboard/pujari", "/dashboard/admin"])

function isActive(pathname: string, href: string) {
  if (href === "/" || EXACT_ROUTES.has(href)) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function DashboardSidebar({ items, drawerItems, portalLabel, footer }: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuth()
  const { expanded: tabletExpanded } = useTabletSidebar()
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [lastPathname, setLastPathname] = React.useState(pathname)

  // Close the mobile drawer whenever the route changes (render-phase update).
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  // The top bar (DashboardLayout) opens the drawer on mobile via a custom event.
  React.useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener("pujaquick:open-sidebar", onOpen)
    return () => window.removeEventListener("pujaquick:open-sidebar", onOpen)
  }, [])

  // Escape closes the drawer; lock body scroll; auto-close at >=768px; focus management
  const closeBtnRef = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (!open) return
    closeBtnRef.current?.focus()
    const focusableSel = 'a[href], button:not([disabled]), input:not([disabled])'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        return
      }
      if (e.key === "Tab") {
        const aside = document.getElementById("dashboard-sidebar")
        if (!aside) return
        const nodes = Array.from(aside.querySelectorAll<HTMLElement>(focusableSel)).filter((el) => el.offsetParent !== null)
        if (nodes.length === 0) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
      document.body.style.overflow = prev
    }
  }, [open])

  // "mobile" = drawer overlay (<768px), "rail" = collapsed tablet rail (768–1023px),
  // "full" = expanded tablet sidebar / desktop sidebar (icon + label).
  const renderContent = (mode: "mobile" | "full" | "rail") => {
    const mobile = mode === "mobile"
    const rail = mode === "rail"
    // The mobile drawer shows ONLY secondary features (never primary tab destinations).
    const sourceItems = mobile && drawerItems ? drawerItems : items
    const q = query.trim().toLowerCase()
    const filtered = q ? sourceItems.filter((i) => i.label.toLowerCase().includes(q)) : sourceItems
    const groups = [
      { key: "menu", label: mobile ? "More" : "Menu", items: filtered.filter((i) => (i.group ?? "menu") === "menu") },
      { key: "account", label: "Account", items: filtered.filter((i) => i.group === "account") },
    ].filter((g) => g.items.length > 0)
    return (
    <div className="relative flex h-full min-h-0 flex-col">
      {/* Decorative jaali lattice + warm glows on the olive panel */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Reference foliage at the sidebar's top-left corner */}
        <Foliage side="left" size="sm" />
        <div className="pattern-jaali absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
        <div className="absolute -left-20 top-28 size-60 rounded-full bg-[radial-gradient(closest-side,rgba(212,168,83,0.22),transparent_72%)]" />
        <div className="absolute -right-24 bottom-36 size-64 rounded-full bg-[radial-gradient(closest-side,rgba(255,177,110,0.18),transparent_72%)]" />
      </div>

      {/* Brand */}
      <div className={cn("relative flex items-center gap-2 px-5 pb-4 pt-6", rail ? "justify-center px-2" : "justify-between")}>
        <Link
          href="/"
          aria-label={rail ? "PujaQuick home" : undefined}
          onClick={() => setOpen(false)}
          className="group/brand flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]/60"
        >
          <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#FBE7BE] via-[#E7C57C] to-[#C3933F] text-[#25351F] shadow-[0_12px_24px_-10px_rgba(0,0,0,0.65)] ring-1 ring-white/50 transition-transform duration-300 group-hover/brand:-rotate-3">
            <Flame className="size-5" strokeWidth={1.9} />
            <span className="absolute -bottom-1 left-1/2 size-1.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#C3933F]" />
          </span>
          <span className={cn("leading-tight", rail && "hidden")}>
            <span className="block font-heading text-[20px] font-bold tracking-tight text-[#FFF8F0]">PujaQuick</span>
            <span className="block text-[11px] font-medium tracking-wide text-[#F5D7BA]/70">{portalLabel}</span>
          </span>
        </Link>
        {mobile ? (
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#F5D7BA] transition hover:bg-white/10"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        ) : null}
      </div>

      {/* Menu search (filters the navigation in place) */}
      <div className={cn("relative px-4 pb-1", rail && "hidden")}>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#F5D7BA]/50" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search menu"
            aria-label="Search dashboard menu"
            className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.07] pl-9 pr-8 text-[13px] text-[#FFF8F0] outline-none transition placeholder:text-[#F5D7BA]/40 focus:border-[#D4A853]/60 focus:bg-white/10 focus:ring-2 focus:ring-[#D4A853]/20"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear menu search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#F5D7BA]/60 transition hover:text-[#FFF8F0]"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Dashboard" className={cn("relative mt-3 flex-1 space-y-4 overflow-y-auto px-3 pb-4", rail && "px-2")}>
        {groups.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-[#F5D7BA]/60">
            No menu items match &ldquo;{query.trim()}&rdquo;.
          </p>
        ) : null}
        {groups.map((g) => (
          <div key={g.key}>
            <p className={cn("px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4A853]/80", rail && "hidden")}>
              {g.label}
            </p>
            <div className="space-y-1">
              {g.items.map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <Link
                    key={`${item.href}-${item.label}`}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    aria-label={rail ? `${item.label}${item.badge !== undefined ? `, ${item.badge}` : ""}` : undefined}
                    title={rail ? item.label : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] transition-all duration-200",
                      rail && "justify-center px-0",
                      active
                        ? "bg-gradient-to-r from-[#F5D7BA] via-[#FFC894] to-[#FFB16E] font-semibold text-[#25351F] shadow-[0_16px_30px_-18px_rgba(0,0,0,0.8)]"
                        : "font-medium text-[#F3E7D8]/80 hover:bg-white/[0.07] hover:text-[#FFF8F0]"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center transition-colors",
                        active ? "text-[#9C4C30]" : "text-[#D4A853]/70 group-hover:text-[#F5D7BA]"
                      )}
                    >
                      {item.icon}
                    </span>
                    <span className={rail ? "sr-only" : "flex-1 truncate"}>{item.label}</span>
                    {item.badge !== undefined ? (
                      rail ? (
                        <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[#C97858] ring-2 ring-[#2B3A22]" />
                      ) : (
                        <span
                          className={cn(
                            "min-w-5 rounded-full px-2 py-0.5 text-center text-[10px] font-bold leading-4",
                            active ? "bg-[#25351F] text-[#FFD9B8]" : "bg-white/10 text-[#F5D7BA]"
                          )}
                        >
                          {item.badge}
                        </span>
                      )
                    ) : null}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sign out */}
      <div className="relative border-t border-[#D4A853]/15 px-3 pb-2 pt-2.5">
        <button
          type="button"
          onClick={() => {
            logout()
            router.push("/")
          }}
          aria-label={rail ? "Sign out" : undefined}
          title={rail ? "Sign out" : undefined}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#F3E7D8]/70 transition-colors hover:bg-white/[0.07] hover:text-[#FFF8F0]",
            rail && "justify-center px-0"
          )}
        >
          <LogOut className="size-4" />
          <span className={rail ? "sr-only" : undefined}>Sign out</span>
        </button>
      </div>

      {!rail && !mobile && footer ? <div className="relative border-t border-[#D4A853]/15 p-3">{footer}</div> : null}
    </div>
    )
  }

  return (
    <>
      {/* Mobile drawer (<768px) */}
      {open ? (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-[#1C2615]/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="dashboard-sidebar"
            data-testid="mobile-secondary-drawer"
            className="absolute inset-y-0 left-0 flex w-[min(86vw,19rem)] max-w-[86vw] flex-col overflow-hidden border-r border-[#D4A853]/25 bg-[linear-gradient(178deg,#34452B_0%,#2B3A22_48%,#1E2A17_100%)] pb-safe text-[#F3E7D8] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard menu"
          >
            {renderContent("mobile")}
          </aside>
        </div>
      ) : null}

      {/* Tablet sidebar (768–1023px): compact icon rail, expandable to full labels */}
      <aside
        aria-label={`${portalLabel} navigation`}
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden border-r border-[#D4A853]/20 bg-[linear-gradient(178deg,#34452B_0%,#2B3A22_48%,#1E2A17_100%)] text-[#F3E7D8] shadow-[24px_0_60px_-38px_rgba(32,45,25,0.65)] transition-[width] duration-300 md:flex lg:hidden",
          tabletExpanded ? "w-[248px]" : "w-[76px]"
        )}
      >
        {renderContent(tabletExpanded ? "full" : "rail")}
      </aside>

      {/* Desktop sidebar (>=1024px) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col overflow-hidden border-r border-[#D4A853]/20 bg-[linear-gradient(178deg,#34452B_0%,#2B3A22_48%,#1E2A17_100%)] text-[#F3E7D8] shadow-[24px_0_60px_-38px_rgba(32,45,25,0.65)] lg:flex">
        {renderContent("full")}
      </aside>
    </>
  )
}
