import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10) || 50, 1), 200)
  let wallet = await prisma.wallet.findUnique({ where: { userId: session.id }, include: { transactions: { orderBy: { createdAt: "desc" }, take: limit } } })
  if (!wallet) {
    wallet = await prisma.wallet.create({ data: { userId: session.id, balance: 0, currency: "INR" }, include: { transactions: true } })
  }
  return NextResponse.json({ success: true, wallet })
}

export async function POST(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "wallet:post", 30, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const schema = z.object({ amount: z.number().positive().max(1000000), type: z.enum(["credit","debit"]).optional(), description: z.string().max(300).optional() })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  const amount = Number(parsed.data.amount)
  const type = parsed.data.type === "debit" ? "debit" : "credit"
  const wallet = await prisma.wallet.upsert({ where: { userId: session.id }, create: { userId: session.id, balance: 0, currency: "INR" }, update: {} })
  const delta = type === "credit" ? amount : -amount
  const updated = await prisma.wallet.update({
    where: { id: wallet.id },
    data: { balance: { increment: delta }, transactions: { create: { amount, type, description: parsed.data.description || (type === "credit" ? "Wallet top-up" : "Wallet debit") } } },
    include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } },
  })
  return NextResponse.json({ success: true, wallet: updated })
}
