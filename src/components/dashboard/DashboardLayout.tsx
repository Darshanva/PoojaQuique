"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Bell, ArrowLeft, LogOut } from "lucide-react"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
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
            <button
              className="relative p-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
              aria-label="Notifications"
            >
              <Bell className="size-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-premium text-white text-[10px] font-bold flex items-center justify-center">
                3
              </span>
            </button>
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm">
              U
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Sign out">
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  )
}
