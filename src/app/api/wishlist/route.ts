import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "Favorite" WHERE "userId" = $1 ORDER BY "createdAt" DESC`, session.id)
  return NextResponse.json({ success: true, items: rows })
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { pujariId?: string; serviceSlug?: string }
  if (!body.pujariId && !body.serviceSlug) return NextResponse.json({ success: false, error: "pujariId or serviceSlug required" }, { status: 400 })
  const id = `fav_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
  await prisma.$executeRawUnsafe(
    `INSERT INTO "Favorite" ("id","userId","pujariId","serviceSlug","createdAt") VALUES ($1,$2,$3,$4,NOW()) ON CONFLICT ("userId","pujariId","serviceSlug") DO NOTHING`,
    id, session.id, body.pujariId || null, body.serviceSlug || null
  )
  return NextResponse.json({ success: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { id?: string; serviceSlug?: string; pujariId?: string }
  if (body.id) await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "id"=$1 AND "userId"=$2`, body.id, session.id)
  else if (body.serviceSlug) await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "userId"=$1 AND "serviceSlug"=$2`, session.id, body.serviceSlug)
  else if (body.pujariId) await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "userId"=$1 AND "pujariId"=$2`, session.id, body.pujariId)
  return NextResponse.json({ success: true })
}
