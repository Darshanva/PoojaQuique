import { NextRequest, NextResponse } from "next/server"
import { limitOr429 } from "@/lib/api-guard"
import { getSessionUser } from "@/lib/auth-session"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const limited = await limitOr429(req, "auth:me:get", 120, 600); if (limited) return limited
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ success: true, user: null })
    }

    // Refresh name/role from DB so updates are reflected
    const dbUser = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, name: true, email: true, phone: true, role: true },
    }).catch(() => null)

    const user = dbUser
      ? {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email ?? "",
          phone: dbUser.phone ?? undefined,
          role: dbUser.role === "PUJARI" ? "pujari" : dbUser.role === "ADMIN" ? "admin" : "devotee",
        }
      : session

    return NextResponse.json({ success: true, user })
  } catch (err) {
    console.error("[api/auth/me]", err)
    // Logged out/invalid session should never look like a server error.
    return NextResponse.json({ success: true, user: null })
  }
}
