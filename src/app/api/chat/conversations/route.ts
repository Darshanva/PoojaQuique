import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { limitOr429 } from "@/lib/api-guard"

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "chat:conversations:get", 120, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10) || 50, 1), 100)

  const convs = await prisma.conversation.findMany({
    where: { OR: [{ userAId: session.id }, { userBId: session.id }] },
    include: {
      userA: { select: { id: true, name: true } },
      userB: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { text: true, createdAt: true, senderId: true, readAt: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
  })

  const items = await Promise.all(convs.map(async (c) => {
    const other = c.userAId === session.id ? c.userB : c.userA
    const unread = await prisma.chatMessage.count({ where: { conversationId: c.id, senderId: { not: session.id }, readAt: null } })
    const last = c.messages[0]
    return {
      id: c.id,
      otherUserId: other.id,
      otherName: other.name,
      lastText: last?.text || "",
      lastAt: (last?.createdAt || c.updatedAt).toISOString(),
      unread,
    }
  }))

  return NextResponse.json({ success: true, conversations: items })
}
