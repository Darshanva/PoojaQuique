"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth, type UserRole } from "@/components/auth/AuthProvider"

const DASHBOARD_ROUTES: Record<UserRole, string> = {
  devotee: "/customer-dashboard",
  pujari: "/pujari-dashboard",
  admin: "/admin-dashboard",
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
      router.replace(DASHBOARD_ROUTES[user.role] ?? "/customer-dashboard")
    }
  }, [status, user, allowedRoles, router])

  if (status === "loading") {
    return <div className="min-h-screen bg-background" aria-hidden="true" />
  }
  if (status === "unauthenticated" || !user) {
    return <div className="min-h-screen bg-background" aria-hidden="true" />
  }
  if (!allowedRoles.includes(user.role)) {
    return <div className="min-h-screen bg-background" aria-hidden="true" />
  }

  return <>{children}</>
}
