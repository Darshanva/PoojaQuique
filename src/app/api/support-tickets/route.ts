import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { sendEmail } from "@/lib/email"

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

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
})

export async function PATCH(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "support-tickets:patch", 30, 600); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const body = await req.json().catch(() => ({}))
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid payload" }, { status: 400 })
    const isAdmin = session.role === "admin"
    // Non-admins may only update their own tickets.
    const row = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
      isAdmin
        ? `SELECT * FROM "SupportTicket" WHERE "id" = $1 LIMIT 1`
        : `SELECT * FROM "SupportTicket" WHERE "id" = $1 AND "userId" = $2 LIMIT 1`,
      ...(isAdmin ? [parsed.data.id] : [parsed.data.id, session.id]),
    )
    if (!row || !row[0]) return NextResponse.json({ success: false, error: "Ticket not found" }, { status: 404 })
    await prisma.$executeRawUnsafe(`UPDATE "SupportTicket" SET "status" = $1::"TicketStatus" WHERE "id" = $2`, [parsed.data.status, parsed.data.id])
    const rows = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "SupportTicket" WHERE "id" = $1 LIMIT 1`, parsed.data.id)
    return NextResponse.json({ success: true, ticket: rows[0] ?? null })
  } catch (err) {
    console.error("[support-tickets PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update ticket" }, { status: 500 })
  }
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
  if (session.email) {
    await sendEmail({
      to: session.email,
      subject: `PujaQuick support ticket received: ${subject}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>We received your support ticket</h2><p><strong>Subject:</strong> ${subject}</p><p><strong>Category:</strong> ${category}</p><p>Our team will respond shortly. Ticket reference: ${id}</p></div>`,
    }).catch((e) => console.error("[support] confirmation email failed:", e instanceof Error ? e.message.slice(0, 250) : String(e).slice(0, 250)))
  }
  return NextResponse.json({ success: true, ticket: rows[0] ?? { id, subject, category, message, priority, status: "OPEN" } }, { status: 201 })
}
