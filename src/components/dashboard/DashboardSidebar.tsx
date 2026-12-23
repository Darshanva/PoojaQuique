"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthProvider"
import { X, LogOut } from "lucide-react"

export interface DashboardNavItem {
  /** Route the item links to, e.g. /dashboard/bookings */
  href: string
  /** Visible label */
  label: string
  /** Lucide icon node */
  icon?: React.ReactNode
  /** Optional badge, e.g. pending request count */
  badge?: string | number
}

interface DashboardSidebarProps {
  items: DashboardNavItem[]
  /** Portal name shown under the brand, e.g. "Devotee portal" */
  portalLabel: string
  /** Optional footer content (e.g. loyalty card) */
  footer?: React.ReactNode
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function DashboardSidebar({ items, portalLabel, footer }: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuth()
  const [open, setOpen] = React.useState(false)
  const [lastPathname, setLastPathname] = React.useState(pathname)

  // Close the mobile drawer whenever the route changes (render-phase update).
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  // Escape closes the drawer; lock body scroll; auto-close at desktop width
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false) }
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

  const sidebarContent = (
    <>
      <div className="px-5 pt-6 pb-5 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
          <span className="font-heading text-xl font-bold text-white">PQ</span>
        </div>
        <div>
          <p className="text-[17px] font-extrabold tracking-tight leading-none text-foreground">PujaQuick</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{portalLabel}</p>
        </div>
      </div>

      <nav className="px-3 mt-5 space-y-1 overflow-y-auto flex-1 pb-4">
        {items.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined ? (
                <span
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full",
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={() => {
            logout()
            router.push("/")
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LogOut className="size-4" />
          <span>Sign out</span>
        </button>
      </div>

      {footer ? <div className="p-3 border-t border-border">{footer}</div> : null}
    </>
  )

  return (
    <>
      {/* Mobile drawer */}
      {open ? (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-[min(85vw,18rem)] max-w-[85vw] bg-surface border-r border-border flex flex-col pb-safe" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <p className="text-sm font-semibold text-foreground">Menu</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-lg hover:bg-muted text-muted-foreground"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain">{sidebarContent}</div>
          </aside>
        </div>
      ) : null}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col bg-surface border-r border-border">
        {sidebarContent}
      </aside>

      {/* Mobile trigger */}
      <div className="lg:hidden sticky top-0 z-40 bg-surface border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <span className="font-heading text-xl font-bold text-white">PQ</span>
          </div>
          <p className="text-[17px] font-extrabold tracking-tight leading-none text-foreground">PujaQuick</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl border border-border bg-surface text-foreground"
          aria-label="Open menu"
          aria-expanded={open}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </>
  )
}
