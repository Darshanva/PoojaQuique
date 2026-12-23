import { NextRequest, NextResponse } from "next/server"
import { requireApiUser } from "@/lib/api-auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const auth = await requireApiUser(["admin"])
  if ("error" in auth) return auth.error
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1), 300)
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: limit })
  return NextResponse.json({ success: true, logs })
}
