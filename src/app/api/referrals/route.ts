import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const createSchema = z.object({ code: z.string().min(3) })

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
    `SELECT * FROM "Referral" WHERE "referrerId" = $1 ORDER BY "createdAt" DESC LIMIT 200`,
    session.id
  )
  return NextResponse.json({ success: true, referrals: rows })
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const code = parsed.data.code.trim().toUpperCase()
  const id = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  await prisma.$executeRawUnsafe(
    `INSERT INTO "Referral" ("id","referrerId","code","status","rewardAmount","createdAt") VALUES ($1,$2,$3,'PENDING',0,NOW())`,
    id, session.id, code
  )
  return NextResponse.json({ success: true, referral: { id, referrerId: session.id, code, status: "PENDING" } }, { status: 201 })
}
