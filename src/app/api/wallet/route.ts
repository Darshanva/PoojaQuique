import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  let wallet = await prisma.wallet.findUnique({ where: { userId: session.id }, include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } } })
  if (!wallet) {
    wallet = await prisma.wallet.create({ data: { userId: session.id, balance: 0, currency: "INR" }, include: { transactions: true } })
  }
  return NextResponse.json({ success: true, wallet })
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { amount?: number; type?: "credit"|"debit"; description?: string }
  const amount = Number(body.amount)
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ success: false, error: "Invalid amount" }, { status: 400 })
  const type = body.type === "debit" ? "debit" : "credit"
  const wallet = await prisma.wallet.upsert({ where: { userId: session.id }, create: { userId: session.id, balance: 0, currency: "INR" }, update: {} })
  const delta = type === "credit" ? amount : -amount
  const updated = await prisma.wallet.update({
    where: { id: wallet.id },
    data: { balance: { increment: delta }, transactions: { create: { amount, type, description: body.description || (type === "credit" ? "Wallet top-up" : "Wallet debit") } } },
    include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } },
  })
  return NextResponse.json({ success: true, wallet: updated })
}
