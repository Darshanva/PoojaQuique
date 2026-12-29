"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { useAuth } from "@/components/auth/AuthProvider"
import { cn } from "@/lib/utils"
import { hasInAppHistory } from "@/lib/nav-history"

interface BackButtonProps {
  /** Visible label. Defaults to "Back". */
  label?: string
  /** Explicit fallback route; when omitted, derives a role-appropriate safe route. */
  fallback?: string
  /** "glass" suits dark olive headers; "light" suits warm surfaces. */
  variant?: "light" | "glass"
  className?: string
}

/** Role-appropriate safe destination when there is no in-app history. */
export function getBackFallback(role?: string | null): string {
  if (role === "pujari") return "/dashboard/pujari"
  if (role === "admin") return "/dashboard/admin"
  if (role === "devotee") return "/dashboard"
  return "/"
}

/**
 * Universal back navigation.
 * - Returns to the previous in-app page when history exists.
 * - Falls back to a role-appropriate safe destination on direct load (no history).
 * - Accessible: real <button>, visible focus ring, aria-label, touch-friendly size.
 * - Hidden below 768px: mobile uses the bottom tab bar + in-flow controls
 *   (the browser's native back/gesture still works). Tablet/desktop keep it.
 */
export function BackButton({ label = "Back", fallback, variant = "light", className }: BackButtonProps) {
  const router = useRouter()
  const { user } = useAuth()
  const target = fallback ?? getBackFallback(user?.role)

  const handleBack = () => {
    if (hasInAppHistory()) {
      const here = window.location.pathname + window.location.search
      router.back()
      // Loop guard: legacy URLs server-redirect forward, so router.back() can
      // bounce straight back to this page. If we haven't left within a moment,
      // fall back to the role home instead of trapping the user.
      window.setTimeout(() => {
        if (window.location.pathname + window.location.search === here) router.push(target)
      }, 1500)
    } else {
      router.push(target)
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      title={label}
      className={cn(
        "hidden min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-[0_8px_20px_-12px_rgba(41,37,36,0.5)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C97858] md:inline-flex",
        variant === "glass"
          ? "border-[#D4A853]/40 bg-white/[0.07] text-[#FFF8F0] hover:bg-white/[0.14]"
          : "border-[#D4A853]/45 bg-[#FFF8F0]/90 text-[#292524] hover:bg-[#FFF2E5] dark:bg-[#2A3520] dark:text-[#FFF8F0] dark:hover:bg-[#303D25]",
        className
      )}
    >
      <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}
