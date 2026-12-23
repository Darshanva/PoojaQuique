import { NextRequest, NextResponse } from "next/server"
import { limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest, ctx: { params: Promise<{ bookingId: string }> }) {
  const limited = await limitOr429(req, "tracking:get", 120, 600); if (limited) return limited
  try {
    const { bookingId } = await ctx.params
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { pujari: { include: { user: { select: { name: true } } } }, service: true, payment: true },
    })
    if (!booking) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })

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
