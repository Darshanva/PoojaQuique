import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { limitOr429 } from "@/lib/api-guard"

export async function GET(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (session.role !== "admin") return NextResponse.json({ success: false, error: "Admin required" }, { status: 403 })
  const limited = await limitOr429(req, "admin:audit:get", 60, 600); if (limited) return limited
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1), 200)
  const entity = searchParams.get("entity") || undefined
  const logs = await prisma.auditLog.findMany({ where: entity ? { entity } : undefined, orderBy: { createdAt: "desc" }, take: limit })
  return NextResponse.json({ success: true, logs })
}
