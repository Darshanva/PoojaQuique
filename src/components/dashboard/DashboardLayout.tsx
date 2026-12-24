"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth/AuthProvider"
import { useNotificationsStore } from "@/lib/notifications-store"
import { Bell, ArrowLeft, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardLayoutProps {
  children: React.ReactNode
  /** Optional sidebar rendered to the left of the top bar. */
  sidebar?: React.ReactNode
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

export function DashboardLayout({ children, sidebar }: DashboardLayoutProps) {
  const { user, logout } = useAuth()
  const unread = useNotificationsStore((s) => s.items.filter((i) => !i.read).length)

  const notificationsHref =
    user?.role === "devotee"
      ? "/dashboard/notifications"
      : user?.role === "pujari"
        ? "/dashboard/pujari/requests"
        : "/dashboard/admin"

  const handleSignOut = () => {
    // logout() clears state, calls the API, then navigates to /auth/login
    logout()
  }

  return (
    <div className="relative min-h-dvh bg-background text-foreground">
      {/* Warm temple atmosphere (restrained for data-heavy pages) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1567591370504-80142b28f1c1?auto=format&fit=crop&w=2000&q=80"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/45 via-background/75 to-background" />
      </div>
      {sidebar}

      <div className={cn(sidebar && "lg:pl-64", "relative z-10")}>
        <nav
          className={cn(
            "sticky top-0 z-30 bg-card border-b border-border",
            sidebar && "hidden lg:block"
          )}
        >
          <div className="flex items-center justify-between max-w-[1400px] mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center"
                aria-label="PujaQuick home"
              >
                <span className="font-heading text-xl font-bold text-white">PQ</span>
              </Link>
              <div className="leading-tight">
                <span className="font-heading text-lg font-bold text-foreground block">PujaQuick</span>
                <span className="text-xs text-muted-foreground">Dashboard</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/">
                  <ArrowLeft className="size-4 mr-2" />
                  Back to site
                </Link>
              </Button>
              <Link
                href={notificationsHref}
                className="relative inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
                aria-label="Notifications"
              >
                <Bell className="size-5" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-premium text-white text-[10px] font-bold flex items-center justify-center">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm">
                {initials(user?.name)}
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Sign out"
                onClick={handleSignOut}
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          </div>
        </nav>

        <main className="mx-auto w-full min-w-0 max-w-[1400px] px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-[max(2rem,env(safe-area-inset-bottom,0px))]">{children}</main>
      </div>
    </div>
  )
}
