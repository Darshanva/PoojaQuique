import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendBookingEmail } from "@/lib/email"

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization")
  const secret = process.env.CRON_SECRET
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }
  const now = new Date()
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000)
  const upcoming = await prisma.booking.findMany({
    where: { scheduledTime: { gte: in24h, lt: in25h }, status: { in: ["PENDING", "ACCEPTED"] } },
    include: { customer: { select: { name: true, email: true } }, service: { select: { name: true } } },
    take: 100,
  })
  let sent = 0
  for (const b of upcoming) {
    if (!b.customer?.email) continue
    if ((b.notes || "").includes("[reminder:24h]")) continue
    try {
      await sendBookingEmail(b.customer.email, { name: b.customer.name, ceremony: b.service?.name || b.notes || "Puja booking", statusLabel: "Reminder: your puja is in ~24 hours", date: b.scheduledTime ? b.scheduledTime.toISOString().slice(0, 10) : undefined, amount: Number(b.fare || 0) })
      await prisma.booking.update({ where: { id: b.id }, data: { notes: [b.notes, "[reminder:24h]"].filter(Boolean).join(" | ") } })
      sent++
    } catch (e) { console.error("[cron/reminders] failed", b.id, e instanceof Error ? e.message : String(e)) }
  }
  return NextResponse.json({ success: true, checked: upcoming.length, sent, at: now.toISOString() })
}
