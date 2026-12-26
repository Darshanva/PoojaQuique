import { NextRequest, NextResponse } from "next/server"
import { limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET(req: NextRequest, ctx: { params: Promise<{ bookingId: string }> }) {
  const limited = await limitOr429(req, "tracking:get", 120, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  try {
    const { bookingId } = await ctx.params
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { pujari: { select: { id: true, userId: true, user: { select: { name: true } } } }, service: true },
    })
    if (!booking) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })
    const allowed =
      session.role === "admin" ||
      booking.customerId === session.id ||
      booking.pujari?.userId === session.id
    if (!allowed) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })

    const steps = ["PENDING", "ACCEPTED", "ONGOING", "COMPLETED"]
    const current = steps.indexOf(String(booking.status))
    return NextResponse.json({
      success: true,
      tracking: {
        bookingId: booking.id,
        status: booking.status,
        scheduledTime: booking.scheduledTime,
        address: booking.address,
        lat: booking.lat,
        lng: booking.lng,
        pujari: booking.pujari?.user?.name ?? null,
        service: booking.service?.name ?? null,
        fare: booking.fare,
        steps: steps.map((s, i) => ({ status: s, done: current >= i && String(booking.status) !== "CANCELLED" })),
        cancelled: String(booking.status) === "CANCELLED",
      },
    })
  } catch (err) {
    console.error("[api/tracking]", err)
    return NextResponse.json({ success: false, error: "Tracking unavailable" }, { status: 503 })
  }
}
