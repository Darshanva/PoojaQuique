import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { BookingStatus } from "@prisma/client"
import { getSessionUser } from "@/lib/auth-session"
import { sendBookingEmail } from "@/lib/email"

async function notifyBookingCustomer(bookingId: string, statusLabel: string) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { select: { name: true, email: true } }, service: { select: { name: true } } },
    })
    if (!booking?.customer?.email) return
    await sendBookingEmail(booking.customer.email, {
      name: booking.customer.name,
      ceremony: booking.service?.name || booking.notes || "Puja booking",
      statusLabel,
      date: booking.scheduledTime ? booking.scheduledTime.toISOString().slice(0, 10) : undefined,
      amount: Number(booking.fare || 0),
    })
  } catch (e) {
    console.error("[bookings] email failed:", e instanceof Error ? e.message.slice(0, 250) : String(e).slice(0, 250))
  }
}

const createSchema = z.object({
  customerId: z.string().min(1),
  pujariId: z.string().optional(),
  serviceId: z.string().optional(),
  ceremony: z.string().optional(),
  scheduledTime: z.string().datetime().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  fare: z.number().positive(),
  notes: z.string().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized", bookings: [] }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status") as BookingStatus | null

    // Scope by role: customers see only their own bookings, pujaris see bookings
    // assigned to them, admins see all. Never return other users' bookings.
    let scope: Record<string, unknown> = {}
    if (session.role === "admin") {
      const customerId = searchParams.get("customerId")
      const pujariId = searchParams.get("pujariId")
      scope = {
        ...(customerId ? { customerId } : {}),
        ...(pujariId ? { pujariId } : {}),
      }
    } else if (session.role === "pujari") {
      const profile = await prisma.pujari.findUnique({ where: { userId: session.id }, select: { id: true } }).catch(() => null)
      scope = profile
        ? { OR: [{ pujariId: profile.id }, { customerId: session.id }] }
        : { customerId: session.id }
    } else {
      scope = { customerId: session.id }
    }

    const bookings = await prisma.booking.findMany({
      where: {
        ...scope,
        ...(status ? { status } : {}),
      },
      include: {
        service: true,
        pujari: { include: { user: { select: { name: true } } } },
        customer: { select: { name: true, email: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    })

    return NextResponse.json({ success: true, bookings })
  } catch (err) {
    console.error("[api/bookings GET]", err)
    return NextResponse.json(
      { success: false, error: "Database unavailable", bookings: [] },
      { status: 503 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Please sign in to book a ceremony." }, { status: 401 })
    const json = await req.json().catch(() => ({}))
    // Bookings always belong to the signed-in user (never demo/other accounts)
    const parsed = createSchema.safeParse({ ...json, customerId: session.id })
    if (!parsed.success) {
      const flat = parsed.error.flatten()
      const msgs = Object.entries(flat.fieldErrors || {}).flatMap(([k, v]) => (Array.isArray(v) ? v : []).map((m) => `${k}: ${String(m)}`))
      return NextResponse.json(
        { success: false, error: [...flat.formErrors, ...msgs].join(". ") || "Invalid booking details." },
        { status: 400 }
      )
    }

    const data = parsed.data
    if (data.scheduledTime && Number.isNaN(new Date(data.scheduledTime).getTime())) {
      return NextResponse.json({ success: false, error: "scheduledTime: Invalid date." }, { status: 400 })
    }
    // Drop unknown pujari/service ids instead of failing the whole booking (FK)
    let pujariId: string | undefined = data.pujariId || undefined
    if (pujariId) {
      const exists = await prisma.pujari.findUnique({ where: { id: pujariId }, select: { id: true } }).catch(() => null)
      if (!exists) pujariId = undefined
    }
    let serviceId: string | undefined = data.serviceId || undefined
    if (serviceId) {
      const svc = await prisma.service.findFirst({ where: { OR: [{ id: serviceId }, { slug: serviceId }] }, select: { id: true } }).catch(() => null)
      serviceId = svc?.id
    }
    const booking = await prisma.booking.create({
      data: {
        customerId: data.customerId,
        pujariId,
        serviceId,
        scheduledTime: data.scheduledTime
          ? new Date(data.scheduledTime)
          : null,
        address: data.address,
        lat: data.lat,
        lng: data.lng,
        fare: data.fare,
        notes: data.notes ?? data.ceremony,
        status: BookingStatus.PENDING,
        payment: {
          create: {
            amount: data.fare,
            status: "PENDING",
          },
        },
      },
      include: { payment: true, service: true },
    })

    await notifyBookingCustomer(booking.id, "Confirmed")
    return NextResponse.json({ success: true, booking }, { status: 201 })
  } catch (err) {
    console.error("[api/bookings POST]", err)
    return NextResponse.json(
      {
        success: false,
        error: "Could not create booking. Please try again.",
      },
      { status: 503 }
    )
  }
}


const patchSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["cancel", "reschedule", "refund", "status"]),
  status: z.nativeEnum(BookingStatus).optional(),
  scheduledTime: z.string().datetime().optional(),
  date: z.string().optional(),
  time: z.string().optional(),
})

export async function PATCH(req: NextRequest) {
  try {
    const json = await req.json()
    const parsed = patchSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
    }
    const { id, action, status, scheduledTime, date, time } = parsed.data
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const existing = await prisma.booking.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })
    if (session.role === "devotee" && existing.customerId !== session.id) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    if (session.role === "pujari" && action === "status") {
      const profile = await prisma.pujari.findUnique({ where: { userId: session.id }, select: { id: true } }).catch(() => null)
      if (!profile || existing.pujariId !== profile.id) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
      }
    }

    if (action === "cancel") {
      const booking = await prisma.booking.update({ where: { id }, data: { status: BookingStatus.CANCELLED, notes: [existing.notes, "Cancelled by user"].filter(Boolean).join(" | ") } })
      await notifyBookingCustomer(id, "Cancelled")
      return NextResponse.json({ success: true, booking })
    }
    if (action === "reschedule") {
      const when = scheduledTime ? new Date(scheduledTime) : (date ? new Date(date + (time ? "T" + time : "T09:00")) : existing.scheduledTime)
      const booking = await prisma.booking.update({ where: { id }, data: { scheduledTime: when, status: BookingStatus.PENDING, notes: [existing.notes, "Rescheduled"].filter(Boolean).join(" | ") } })
      return NextResponse.json({ success: true, booking })
    }
    if (action === "refund") {
      const booking = await prisma.booking.update({ where: { id }, data: { notes: [existing.notes, "Refund requested"].filter(Boolean).join(" | ") } })
      await prisma.payment.updateMany({ where: { bookingId: id }, data: { status: "PENDING" } }).catch(() => null)
      await notifyBookingCustomer(id, "Refund Requested")
      return NextResponse.json({ success: true, booking, refundRequested: true })
    }
    if (action === "status" && status) {
      const booking = await prisma.booking.update({ where: { id }, data: { status } })
      if (status === BookingStatus.ACCEPTED) await notifyBookingCustomer(id, "Accepted")
      else if (status === BookingStatus.CANCELLED) await notifyBookingCustomer(id, "Cancelled")
      else if (status === BookingStatus.COMPLETED) await notifyBookingCustomer(id, "Completed")
      return NextResponse.json({ success: true, booking })
    }
    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 })
  } catch (err) {
    console.error("[api/bookings PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update booking" }, { status: 500 })
  }
}
