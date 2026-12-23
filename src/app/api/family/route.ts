import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "FamilyMember" WHERE "userId"=$1 ORDER BY "createdAt" DESC`, session.id)
  return NextResponse.json({ success: true, members: rows })
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { name?: string; relation?: string; gotram?: string; nakshatram?: string; rasi?: string; dob?: string }
  if (!body.name) return NextResponse.json({ success: false, error: "Name required" }, { status: 400 })
  const id = `fam_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
  await prisma.$executeRawUnsafe(
    `INSERT INTO "FamilyMember" ("id","userId","name","relation","gotram","nakshatram","rasi","dob","createdAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())`,
    id, session.id, body.name, body.relation || null, body.gotram || null, body.nakshatram || null, body.rasi || null, body.dob ? new Date(body.dob) : null
  )
  return NextResponse.json({ success: true, member: { id, ...body } }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { id?: string }
  if (!body.id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 })
  await prisma.$executeRawUnsafe(`DELETE FROM "FamilyMember" WHERE "id"=$1 AND "userId"=$2`, body.id, session.id)
  return NextResponse.json({ success: true })
}
