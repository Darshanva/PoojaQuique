"use client"

import * as React from "react"

/**
 * Shared tablet-sidebar mode for the dashboard shell.
 *
 * DashboardLayout owns the state (it also drives the main-content padding),
 * DashboardSidebar consumes it to render the compact/expanded rail between
 * 768px and 1023px. Desktop (>=1024px) always shows the full sidebar and
 * mobile (<768px) uses the floating bottom tab bar, so this only matters
 * in the tablet band. The choice persists in localStorage.
 */
export interface TabletSidebarValue {
  expanded: boolean
  toggle: () => void
}

export const TabletSidebarContext = React.createContext<TabletSidebarValue>({
  expanded: false,
  toggle: () => {},
})

export function useTabletSidebar() {
  return React.useContext(TabletSidebarContext)
}

const STORAGE_KEY = "pq-tablet-sidebar-expanded"

export function useTabletSidebarState(): TabletSidebarValue {
  // Read the persisted preference as an external store (false during SSR).
  const stored = React.useSyncExternalStore(
    (onChange) => {
      window.addEventListener("storage", onChange)
      return () => window.removeEventListener("storage", onChange)
    },
    () => {
      try {
        return window.localStorage.getItem(STORAGE_KEY) === "1"
      } catch {
        return false
      }
    },
    () => false
  )
  const [override, setOverride] = React.useState<boolean | null>(null)
  const expanded = override ?? stored

  const toggle = React.useCallback(() => {
    setOverride((prev) => {
      const next = !(prev ?? stored)
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0")
      } catch { /* storage unavailable */ }
      return next
    })
  }, [stored])

  return { expanded, toggle }
}
