import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { auditLog } from "@/lib/audit"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

async function requireAdmin() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (session.role !== "admin") return NextResponse.json({ success: false, error: "Admin required" }, { status: 403 })
  return null
}

function mapStatus(s: string) {
  return s === "PAID" ? "success" : s === "REFUNDED" ? "refunded" : s === "FAILED" ? "failed" : "pending"
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "200", 10) || 200, 1), 500)
  const guard = await requireAdmin(); if (guard) return guard
  const payments = await prisma.payment.findMany({
    include: { booking: { include: { customer: { select: { name: true } }, service: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
      take: limit,
  })
  const mapped = payments.map((p) => ({
    id: p.id,
    userName: p.booking?.customer?.name || "Customer",
    ceremony: p.booking?.service?.name || p.booking?.notes || "Puja booking",
    amount: Number(p.amount || 0),
    method: p.razorpayPaymentId ? "card" : "upi",
    status: mapStatus(p.status),
    date: p.createdAt.toISOString().slice(0, 10),
    transactionId: p.razorpayPaymentId || p.razorpayOrderId || p.id,
  }))
  return NextResponse.json({ success: true, payments: mapped })
}

const patchSchema = z.object({ id: z.string().min(1), status: z.enum(["PENDING", "PAID", "REFUNDED", "FAILED"]) })
export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin(); if (guard) return guard
  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid payload." }, { status: 400 })
  const session = await getSessionUser()
  const updated = await prisma.payment.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } }).catch(() => null)
  if (!updated) return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 })
  await auditLog({ actorId: session?.id, actorRole: session?.role, action: "admin.payment.status", entity: "Payment", entityId: updated.id, meta: { status: parsed.data.status } })
  return NextResponse.json({ success: true, payment: { id: updated.id, status: mapStatus(updated.status) } })
}
