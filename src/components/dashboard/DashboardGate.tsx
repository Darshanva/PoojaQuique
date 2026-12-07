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
      router.replace("/auth/login")
      return
    }
    if (user && !allowedRoles.includes(user.role)) {
      router.replace(DASHBOARD_ROUTES[user.role] ?? "/dashboard")
    }
  }, [status, user, allowedRoles, router])

  if (status === "loading") {
    return <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">Loading your dashboard...</div>
  }
  if (status === "unauthenticated" || !user) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">Redirecting to sign in...</div>
  }
  if (!allowedRoles.includes(user.role)) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">Redirecting to your dashboard...</div>
  }

  return <>{children}</>
}
