import { NextRequest, NextResponse } from "next/server"

const PROTECTED_PREFIXES = ["/dashboard"]
const AUTH_PAGES = ["/auth/login", "/auth/signup"]

function roleHome(role: string | null) {
  if (role === "admin") return "/dashboard/admin"
  if (role === "pujari") return "/dashboard/pujari"
  return "/dashboard"
}

function parseRoleFromCookie(token: string | undefined): string | null {
  if (!token) return null
  try {
    const [payload] = token.split(".")
    if (!payload) return null
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")
    const json = JSON.parse(atob(padded)) as { role?: string }
    return json.role ?? null
  } catch {
    return null
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get("pq_session")?.value
  const role = parseRoleFromCookie(token)
  const isAuthed = !!role

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))
  // If no server session cookie, allow through; client-side DashboardGate handles demo/local sessions.
  if (isProtected && !isAuthed) {
    return NextResponse.next()
  }

  if (isProtected && isAuthed && role) {
    // basic role routing guard
    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      const url = req.nextUrl.clone(); url.pathname = roleHome(role); return NextResponse.redirect(url)
    }
    if (pathname.startsWith("/dashboard/pujari") && role !== "pujari") {
      // admin may access? no, keep strict
      const url = req.nextUrl.clone(); url.pathname = roleHome(role); return NextResponse.redirect(url)
    }
    if (pathname === "/dashboard" || (pathname.startsWith("/dashboard/") && !pathname.startsWith("/dashboard/admin") && !pathname.startsWith("/dashboard/pujari"))) {
      if (role !== "devotee") {
        const url = req.nextUrl.clone(); url.pathname = roleHome(role); return NextResponse.redirect(url)
      }
    }
  }

  if (isAuthed && AUTH_PAGES.some((p) => pathname.startsWith(p))) {
    const url = req.nextUrl.clone()
    url.pathname = roleHome(role)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
}
