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

/** Canonical client/socket room id: sorted participant user ids joined by "__".
 *  Both sides compute the same value independently, so realtime rooms and
 *  REST lookups agree. DB rows may have generated ids (legacy) — resolve by pair. */
function canonicalId(a: string, b: string) {
  return [a, b].sort().join("__")
}

function parsePair(id: string): [string, string] | null {
  const parts = id.split("__").filter(Boolean)
  if (parts.length !== 2) return null
  const [a, b] = [...parts].sort()
  return [a, b]
}

/** Accept either a user id or a pujari-profile id as a participant reference. */
async function resolveUserId(id: string): Promise<string | null> {
  const u = await prisma.user.findUnique({ where: { id }, select: { id: true } }).catch(() => null)
  if (u) return u.id
  const p = await prisma.pujari.findUnique({ where: { id }, select: { userId: true } }).catch(() => null)
  return p?.userId ?? null
}

type ConvRow = { id: string; userAId: string; userBId: string }

async function resolveConversation(id: string): Promise<ConvRow | null> {
  const byId = await prisma.conversation
    .findUnique({ where: { id }, select: { id: true, userAId: true, userBId: true } })
    .catch(() => null)
  if (byId) return byId
  const pair = parsePair(id)
  if (!pair) return null
  const [ra, rb] = await Promise.all([resolveUserId(pair[0]), resolveUserId(pair[1])])
  if (!ra || !rb) return null
  const [a, b] = [ra, rb].sort()
  return prisma.conversation
    .findUnique({ where: { userAId_userBId: { userAId: a, userBId: b } }, select: { id: true, userAId: true, userBId: true } })
    .catch(() => null)
}

function isParticipant(conv: ConvRow, userId: string) {
  return conv.userAId === userId || conv.userBId === userId
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const conversationId = searchParams.get("conversationId")
    if (!conversationId) return NextResponse.json({ success: false, error: "conversationId required" }, { status: 400 })

    const conv = await resolveConversation(conversationId)
    if (!conv) {
      // Brand-new thread (no DB row yet): legitimate when the canonical pair
      // includes the caller and the other participant is a real user.
      const pair = parsePair(conversationId)
      if (pair) {
        const [ra, rb] = await Promise.all([resolveUserId(pair[0]), resolveUserId(pair[1])])
        if (ra && rb && (ra === session.id || rb === session.id)) {
          return NextResponse.json({ success: true, messages: [], nextCursor: null, conversationId: canonicalId(ra, rb) })
        }
      }
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    if (!isParticipant(conv, session.id)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    const canonical = canonicalId(conv.userAId, conv.userBId)
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1), 200)
    const before = searchParams.get("before")
    const messages = await prisma.chatMessage.findMany({
      where: { conversationId: conv.id, ...(before ? { createdAt: { lt: new Date(before) } } : {}) },
      include: { sender: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    })
    const ordered = messages.reverse()
    return NextResponse.json({ success: true, conversationId: canonical, messages: ordered.map((m) => ({ id: m.id, conversationId: canonical, senderId: m.senderId, senderName: m.sender.name, text: m.text || "", image: m.imageUrl || undefined, createdAt: m.createdAt.toISOString(), read: !!m.readAt })), nextCursor: messages.length === limit ? ordered[0]?.createdAt : null })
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
    const { recipientId, text, imageUrl } = parsed.data
    if (!text.trim() && !imageUrl) return NextResponse.json({ success: false, error: "Message required" }, { status: 400 })
    if (recipientId === session.id) return NextResponse.json({ success: false, error: "Invalid recipient" }, { status: 400 })

    // Recipient must be a real user (prevents phantom threads like "pujari-1");
    // a pujari-profile id is resolved to its user id for robustness across entry points
    const recipientUserId = await resolveUserId(recipientId)
    if (!recipientUserId) return NextResponse.json({ success: false, error: "Recipient not found" }, { status: 404 })
    if (recipientUserId === session.id) return NextResponse.json({ success: false, error: "Invalid recipient" }, { status: 400 })

    const canonical = canonicalId(session.id, recipientUserId)
    const [a, b] = [session.id, recipientUserId].sort()
    const conv = await prisma.conversation.upsert({
      where: { userAId_userBId: { userAId: a, userBId: b } },
      update: { updatedAt: new Date() },
      create: { id: canonical, userAId: a, userBId: b },
    }).catch(async () => {
      // fallback: locate by pair (legacy row with generated id)
      return prisma.conversation.findUnique({ where: { userAId_userBId: { userAId: a, userBId: b } } })
    })
    const convId = conv?.id
    if (!convId) return NextResponse.json({ success: false, error: "Could not create conversation" }, { status: 500 })
    if (conv && !isParticipant(conv, session.id)) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })

    const msg = await prisma.chatMessage.create({
      data: { conversationId: convId, senderId: session.id, text: text.trim() || null, imageUrl: imageUrl || null },
      include: { sender: { select: { name: true } } },
    })
    await prisma.conversation.update({ where: { id: convId }, data: { updatedAt: new Date() } }).catch(() => null)
    // Respond with the canonical id so both clients key messages/rooms identically
    return NextResponse.json({ success: true, message: { id: msg.id, conversationId: canonical, senderId: msg.senderId, senderName: msg.sender.name, text: msg.text || "", image: msg.imageUrl || undefined, createdAt: msg.createdAt.toISOString(), read: false }, conversationId: canonical })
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
    const conv = await resolveConversation(conversationId)
    if (!conv || !isParticipant(conv, session.id)) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    await prisma.chatMessage.updateMany({ where: { conversationId: conv.id, senderId: { not: session.id }, readAt: null }, data: { readAt: new Date() } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[api/chat PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update" }, { status: 500 })
  }
}
