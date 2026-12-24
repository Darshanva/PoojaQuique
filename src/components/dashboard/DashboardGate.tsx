"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth, type UserRole } from "@/components/auth/AuthProvider"

const DASHBOARD_ROUTES: Record<UserRole, string> = {
  devotee: "/dashboard",
  pujari: "/dashboard/pujari",
  admin: "/dashboard/admin",
}

export function DashboardGate({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[]
  children: React.ReactNode
}) {
  const { user, status } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (status === "loading") return
    if (status === "unauthenticated") {
      // Preserve the intended destination (e.g. a chat deep link) across login
      const next = encodeURIComponent(window.location.pathname + window.location.search)
      router.replace(`/auth/login?next=${next}`)
      return
    }
    if (user && !allowedRoles.includes(user.role)) {
      router.replace(DASHBOARD_ROUTES[user.role] ?? "/dashboard")
    }
  }, [status, user, allowedRoles, router])

  if (status === "loading") {
    return <div className="min-h-dvh bg-background flex items-center justify-center text-sm text-muted-foreground">Loading your dashboard...</div>
  }
  if (status === "unauthenticated" || !user) {
    return <div className="min-h-dvh bg-background flex items-center justify-center text-sm text-muted-foreground">Redirecting to sign in...</div>
  }
  if (!allowedRoles.includes(user.role)) {
    return <div className="min-h-dvh bg-background flex items-center justify-center text-sm text-muted-foreground">Redirecting to your dashboard...</div>
  }

  return <>{children}</>
}
