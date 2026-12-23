import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1), 200)
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "Favorite" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT $2`, session.id, limit)
  return NextResponse.json({ success: true, items: rows })
}

export async function POST(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "wishlist:post", 60, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const schema = z.object({ pujariId: z.string().max(100).optional(), serviceSlug: z.string().max(120).optional() })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success || (!parsed.data.pujariId && !parsed.data.serviceSlug)) return NextResponse.json({ success: false, error: "pujariId or serviceSlug required" }, { status: 400 })
  const body = parsed.data
  const id = `fav_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
  await prisma.$executeRawUnsafe(
    `INSERT INTO "Favorite" ("id","userId","pujariId","serviceSlug","createdAt") VALUES ($1,$2,$3,$4,NOW()) ON CONFLICT ("userId","pujariId","serviceSlug") DO NOTHING`,
    id, session.id, body.pujariId || null, body.serviceSlug || null
  )
  return NextResponse.json({ success: true })
}

export async function DELETE(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "wishlist:delete", 60, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const schema = z.object({ id: z.string().max(100).optional(), serviceSlug: z.string().max(120).optional(), pujariId: z.string().max(100).optional() })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  const body = parsed.success ? parsed.data : {}
  if (body.id) await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "id"=$1 AND "userId"=$2`, body.id, session.id)
  else if (body.serviceSlug) await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "userId"=$1 AND "serviceSlug"=$2`, session.id, body.serviceSlug)
  else if (body.pujariId) await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "userId"=$1 AND "pujariId"=$2`, session.id, body.pujariId)
  return NextResponse.json({ success: true })
}
