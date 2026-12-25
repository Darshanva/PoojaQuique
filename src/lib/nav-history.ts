"use client"

/**
 * Next.js 16 App Router uses `history.pushState` without a history index.
 * Relying on `window.history.length > 1` causes `router.back()` to leave the
 * app (e.g. to about:blank or an external referrer) on a direct page load.
 *
 * We stamp each in-app pushState entry with a monotonic depth. Popping back
 * restores the previous entry's state automatically, so depth > 0 means there
 * is a genuine in-app page to return to.
 */

const DEPTH_KEY = "__pujaquickNavDepth"
let installed = false

export function installBackHistory() {
  if (installed || typeof window === "undefined") return
  installed = true
  const original = window.history.pushState.bind(window.history)
  window.history.pushState = function (state: unknown, unused: string, url?: string | URL | null) {
    const current = (window.history.state as Record<string, unknown> | null)?.[DEPTH_KEY]
    const depth = typeof current === "number" ? current + 1 : 1
    const next = state && typeof state === "object" ? { ...(state as Record<string, unknown>), [DEPTH_KEY]: depth } : { [DEPTH_KEY]: depth }
    return original(next, unused, url)
  }
}

export function hasInAppHistory(): boolean {
  if (typeof window === "undefined") return false
  const depth = (window.history.state as Record<string, unknown> | null)?.[DEPTH_KEY]
  if (typeof depth === "number") return depth > 0
  // Legacy Next.js builds expose an idx on history.state
  const idx = (window.history.state as Record<string, unknown> | null)?.idx
  return typeof idx === "number" ? idx > 0 : false
}
