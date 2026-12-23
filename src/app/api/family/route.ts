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
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "FamilyMember" WHERE "userId"=$1 ORDER BY "createdAt" DESC LIMIT $2`, session.id, limit)
  return NextResponse.json({ success: true, members: rows })
}

export async function POST(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "family:post", 30, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const schema = z.object({ name: z.string().min(1).max(120), relation: z.string().max(80).optional().nullable(), gotram: z.string().max(120).optional().nullable(), nakshatram: z.string().max(120).optional().nullable(), rasi: z.string().max(120).optional().nullable(), dob: z.string().max(40).optional().nullable() })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  const body = parsed.data
  const id = `fam_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
  await prisma.$executeRawUnsafe(
    `INSERT INTO "FamilyMember" ("id","userId","name","relation","gotram","nakshatram","rasi","dob","createdAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())`,
    id, session.id, body.name.trim(), body.relation?.trim() || null, body.gotram?.trim() || null, body.nakshatram?.trim() || null, body.rasi?.trim() || null, body.dob ? new Date(body.dob) : null
  )
  return NextResponse.json({ success: true, member: { id, ...body } }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "family:delete", 30, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const schema = z.object({ id: z.string().min(1).max(100) })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "id required" }, { status: 400 })
  await prisma.$executeRawUnsafe(`DELETE FROM "FamilyMember" WHERE "id"=$1 AND "userId"=$2`, parsed.data.id, session.id)
  return NextResponse.json({ success: true })
}
