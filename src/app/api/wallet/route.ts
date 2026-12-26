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

const schema = z.object({
  amount: z.number().positive().max(1000000),
  type: z.enum(["credit", "debit"]).optional(),
  source: z.enum(["loyalty_redemption", "admin_adjustment", "wallet_topup"]).optional(),
  userId: z.string().max(100).optional(),
  description: z.string().max(300).optional(),
})

export async function POST(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "wallet:post", 30, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  const { amount, source, description } = parsed.data
  const type = parsed.data.type === "credit" ? "credit" : "debit"
  const targetUserId = session.role === "admin" && parsed.data.userId ? parsed.data.userId : session.id

  if (type === "credit") {
    // Credits must always be backed by a real payment, a verified loyalty
    // redemption, or an explicit admin adjustment — never client-minted money.
    if (source === "admin_adjustment") {
      if (session.role !== "admin") return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    } else if (source === "loyalty_redemption") {
      if (amount !== 100 || targetUserId !== session.id) {
        return NextResponse.json({ success: false, error: "Invalid redemption" }, { status: 400 })
      }
    } else {
      return NextResponse.json({ success: false, error: "Wallet top-up requires a verified payment." }, { status: 402 })
    }

    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.upsert({
        where: { userId: targetUserId },
        create: { userId: targetUserId, balance: 0, currency: "INR" },
        update: {},
      })
      if (source === "loyalty_redemption") {
        const [completed, redemptions] = await Promise.all([
          tx.booking.count({ where: { customerId: targetUserId, status: "COMPLETED" } }),
          tx.walletTransaction.count({ where: { walletId: wallet.id, type: "credit", description: { startsWith: "Loyalty redemption" } } }),
        ])
        if (redemptions >= completed) throw new Error("NO_REDEMPTION")
      }
      return tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { increment: amount },
          transactions: {
            create: {
              amount,
              type: "credit",
              description: description || (source === "loyalty_redemption" ? "Loyalty redemption" : "Admin adjustment"),
            },
          },
        },
        include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } },
      })
    }).catch((e) => (e instanceof Error && e.message === "NO_REDEMPTION" ? "NO_REDEMPTION" : null))
    if (result === "NO_REDEMPTION") {
      return NextResponse.json({ success: false, error: "No loyalty points available to redeem." }, { status: 400 })
    }
    if (!result) return NextResponse.json({ success: false, error: "Could not credit wallet" }, { status: 500 })
    return NextResponse.json({ success: true, wallet: result })
  }

  // Debit: atomic conditional update prevents negative balances & race conditions.
  const result = await prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.upsert({
      where: { userId: targetUserId },
      create: { userId: targetUserId, balance: 0, currency: "INR" },
      update: {},
    })
    const updated = await tx.wallet.updateMany({
      where: { id: wallet.id, balance: { gte: amount } },
      data: { balance: { decrement: amount } },
    })
    if (updated.count === 0) return null
    await tx.walletTransaction.create({
      data: { walletId: wallet.id, amount, type: "debit", description: description || "Wallet debit" },
    })
    return tx.wallet.findUnique({
      where: { id: wallet.id },
      include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } },
    })
  })
  if (!result) return NextResponse.json({ success: false, error: "Insufficient balance" }, { status: 400 })
  return NextResponse.json({ success: true, wallet: result })
}
