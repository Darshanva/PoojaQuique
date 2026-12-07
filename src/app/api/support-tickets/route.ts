import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const createSchema = z.object({
  subject: z.string().min(2),
  category: z.string().min(2),
  message: z.string().min(2),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
})

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const isAdmin = session.role === "admin"
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
    isAdmin
      ? `SELECT * FROM "SupportTicket" ORDER BY "createdAt" DESC LIMIT 200`
      : `SELECT * FROM "SupportTicket" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT 200`,
    ...(isAdmin ? [] : [session.id])
  )
  return NextResponse.json({ success: true, tickets: rows })
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const { subject, category, message, priority } = parsed.data
  const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  await prisma.$executeRawUnsafe(
    `INSERT INTO "SupportTicket" ("id","userId","subject","category","message","status","priority","createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,'OPEN'::"TicketStatus",$6::"TicketPriority",NOW(),NOW())`,
    id, session.id, subject, category, message, priority
  )
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "SupportTicket" WHERE "id" = $1 LIMIT 1`, id)
  return NextResponse.json({ success: true, ticket: rows[0] ?? { id, subject, category, message, priority, status: "OPEN" } }, { status: 201 })
}
