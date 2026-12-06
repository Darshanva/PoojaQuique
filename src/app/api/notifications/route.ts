import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const createSchema = z.object({
  userId: z.string().min(1).optional(),
  title: z.string().min(1),
  body: z.string().optional(),
  kind: z.string().optional(),
  link: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const session = await getSessionUser()
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("userId") || session?.id
  if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (session && session.role !== "admin" && session.id !== userId) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })

  const items = await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 100 })
  return NextResponse.json({ success: true, items })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const session = await getSessionUser()
  const userId = parsed.data.userId || session?.id
  if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const item = await prisma.notification.create({ data: { userId, title: parsed.data.title, body: parsed.data.body, link: parsed.data.link } })
  return NextResponse.json({ success: true, item }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { id?: string; markAllRead?: boolean }
  if (body.markAllRead) {
    await prisma.notification.updateMany({ where: { userId: session.id, read: false }, data: { read: true } })
    return NextResponse.json({ success: true })
  }
  if (!body.id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 })
  const item = await prisma.notification.update({ where: { id: body.id }, data: { read: true } })
  return NextResponse.json({ success: true, item })
}
