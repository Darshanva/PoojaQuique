import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

/** Only same-origin, non-protocol-relative paths are safe for client navigation. */
function safeLink(link?: string) {
  if (!link) return null
  if (!link.startsWith("/") || link.startsWith("//") || link.startsWith("/\\") || /[\r\n]/.test(link)) return null
  return link
}

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "notifications:get", 120, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const requestedId = searchParams.get("userId")
  if (requestedId && session.role !== "admin" && requestedId !== session.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
  }
  const userId = session.role === "admin" && requestedId ? requestedId : session.id
  try {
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
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    if (body.userId && session.role !== "admin" && body.userId !== session.id) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    const userId = session.role === "admin" && body.userId ? body.userId : session.id
    const item = await prisma.notification.create({ data: { userId, title: body.title, body: body.body, link: safeLink(body.link) ?? undefined, kind: body.kind } })
    return NextResponse.json({ success: true, item })
  } catch { return NextResponse.json({ success: false, error: "Failed" }, { status: 500 }) }
}

export async function PATCH(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "notifications:patch", 60, 600); if (limited) return limited
    const schema = z.object({ id: z.string().max(100).optional(), all: z.boolean().optional(), markAllRead: z.boolean().optional(), read: z.boolean().optional() })
    const parsed = schema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
    const body = parsed.data
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const userId = session.id
    if (body.all || body.markAllRead) {
      await prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } })
      return NextResponse.json({ success: true })
    }
    if (!body.id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 })
    const item = await prisma.notification.updateMany({ where: { id: body.id, userId }, data: { read: body.read !== false } })
    return NextResponse.json({ success: true, updated: item.count })
  } catch { return NextResponse.json({ success: false, error: "Failed" }, { status: 500 }) }
}
