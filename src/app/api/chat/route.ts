import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"

const postSchema = z.object({
  conversationId: z.string().min(1).max(200),
  recipientId: z.string().min(1).max(100),
  text: z.string().max(4000).optional().default(""),
  imageUrl: z.string().url().max(2000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const conversationId = searchParams.get("conversationId")
    if (!conversationId) return NextResponse.json({ success: false, error: "conversationId required" }, { status: 400 })

    const conv = await prisma.conversation.findUnique({ where: { id: conversationId }, select: { id: true, userAId: true, userBId: true } })
    if (!conv || (conv.userAId !== session.id && conv.userBId !== session.id)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1), 200)
    const before = searchParams.get("before")
    const messages = await prisma.chatMessage.findMany({
      where: { conversationId, ...(before ? { createdAt: { lt: new Date(before) } } : {}) },
      include: { sender: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    })
    const ordered = messages.reverse()
    return NextResponse.json({ success: true, messages: ordered.map((m) => ({ id: m.id, conversationId: m.conversationId, senderId: m.senderId, senderName: m.sender.name, text: m.text || "", image: m.imageUrl || undefined, createdAt: m.createdAt.toISOString(), read: !!m.readAt })), nextCursor: messages.length === limit ? ordered[0]?.createdAt : null })
  } catch (err) {
    console.error("[api/chat GET]", err)
    return NextResponse.json({ success: false, error: "Could not load messages" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "chat:post", 60, 120); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const parsed = postSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid message" }, { status: 400 })
    const { conversationId, recipientId, text, imageUrl } = parsed.data
    if (!text.trim() && !imageUrl) return NextResponse.json({ success: false, error: "Message required" }, { status: 400 })
    if (recipientId === session.id) return NextResponse.json({ success: false, error: "Invalid recipient" }, { status: 400 })

    // Ensure conversation exists and belongs to participants
    const [a, b] = [session.id, recipientId].sort()
    const conv = await prisma.conversation.upsert({
      where: { userAId_userBId: { userAId: a, userBId: b } },
      update: { updatedAt: new Date() },
      create: { id: conversationId.includes("_") ? undefined : conversationId, userAId: a, userBId: b },
    }).catch(async () => {
      // fallback: locate by pair
      return prisma.conversation.findUnique({ where: { userAId_userBId: { userAId: a, userBId: b } } })
    })
    const convId = conv?.id
    if (!convId) return NextResponse.json({ success: false, error: "Could not create conversation" }, { status: 500 })
    if (conv && conv.userAId !== session.id && conv.userBId !== session.id) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })

    const msg = await prisma.chatMessage.create({
      data: { conversationId: convId, senderId: session.id, text: text.trim() || null, imageUrl: imageUrl || null },
      include: { sender: { select: { name: true } } },
    })
    await prisma.conversation.update({ where: { id: convId }, data: { updatedAt: new Date() } }).catch(() => null)
    return NextResponse.json({ success: true, message: { id: msg.id, conversationId: msg.conversationId, senderId: msg.senderId, senderName: msg.sender.name, text: msg.text || "", image: msg.imageUrl || undefined, createdAt: msg.createdAt.toISOString(), read: false }, conversationId: convId })
  } catch (err) {
    console.error("[api/chat POST]", err)
    return NextResponse.json({ success: false, error: "Could not send message" }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const body = await req.json().catch(() => null) as { conversationId?: string } | null
    const conversationId = String(body?.conversationId || "")
    if (!conversationId) return NextResponse.json({ success: false, error: "conversationId required" }, { status: 400 })
    const conv = await prisma.conversation.findUnique({ where: { id: conversationId }, select: { userAId: true, userBId: true } })
    if (!conv || (conv.userAId !== session.id && conv.userBId !== session.id)) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    await prisma.chatMessage.updateMany({ where: { conversationId, senderId: { not: session.id }, readAt: null }, data: { readAt: new Date() } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[api/chat PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update" }, { status: 500 })
  }
}
