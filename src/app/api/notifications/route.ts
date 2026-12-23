import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

function demoNotifications() {
  const now = Date.now()
  return [
    { id: "n1", title: "Booking confirmed", body: "Your puja is scheduled. Tap to view details.", read: false, createdAt: new Date(now - 2 * 3600000).toISOString() },
  ]
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const userIdParam = searchParams.get("userId")
  const session = await getSessionUser()
  const userId = session?.id || userIdParam || "guest"
  if (userId === "guest" || userId === "demo_customer") return NextResponse.json({ success: true, items: [], demo: true })
  try {
    if (session && session.role !== "admin" && session.id !== userId) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10) || 50, 1), 100)
    const items = await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: limit })
    return NextResponse.json({ success: true, items })
  } catch { return NextResponse.json({ success: true, items: [] }) }
}

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "notifications:post", 60, 600); if (limited) return limited
    const schema = z.object({ userId: z.string().max(100).optional(), title: z.string().min(1).max(200), body: z.string().max(2000).optional(), link: z.string().max(500).optional(), kind: z.string().max(50).optional() })
    const parsed = schema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
    const body = parsed.data
    const session = await getSessionUser()
    const userId = session?.id || body.userId
    if (!userId) return NextResponse.json({ success: false, error: "userId/title required" }, { status: 400 })
    if (session && session.role !== "admin" && session.id !== userId) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    const item = await prisma.notification.create({ data: { userId, title: body.title, body: body.body, link: body.link, kind: body.kind } })
    return NextResponse.json({ success: true, item })
  } catch (err) { return NextResponse.json({ success: false, error: "Failed" }, { status: 500 }) }
}

export async function PATCH(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "notifications:patch", 60, 600); if (limited) return limited
    const schema = z.object({ id: z.string().max(100).optional(), all: z.boolean().optional(), read: z.boolean().optional() })
    const parsed = schema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
    const body = parsed.data
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const userId = session.id
    if (body.all) {
      await prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } })
      return NextResponse.json({ success: true })
    }
    if (!body.id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 })
    const item = await prisma.notification.updateMany({ where: { id: body.id, userId }, data: { read: body.read !== false } })
    return NextResponse.json({ success: true, updated: item.count })
  } catch { return NextResponse.json({ success: false, error: "Failed" }, { status: 500 }) }
}
