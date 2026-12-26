import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { BookingStatus } from "@prisma/client"
import { getSessionUser } from "@/lib/auth-session"
import { sendBookingEmail } from "@/lib/email"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { auditLog } from "@/lib/audit"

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
  customerId: z.string().min(1).max(100),
  pujariId: z.string().max(100).optional(),
  serviceId: z.string().max(100).optional(),
  ceremony: z.string().max(200).optional(),
  scheduledTime: z.string().datetime().optional(),
  address: z.string().max(500).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  fare: z.number().positive().max(10000000),
  notes: z.string().max(1000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized", bookings: [] }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status") as BookingStatus | null
    const take = Math.min(Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1), 200)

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
        service: { select: { id: true, name: true, slug: true } },
        pujari: { include: { user: { select: { id: true, name: true } } } },
        // Customer email is intentionally not exposed here; PII stays server-side.
        customer: { select: { name: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
      take,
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
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "bookings:create", 20, 600); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Please sign in to book a ceremony." }, { status: 401 })
    const json = await req.json().catch(() => ({}))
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
    // Server-side slot conflict guard (same pujari, same scheduled time, active status)
    if (data.pujariId && data.scheduledTime) {
      const when = new Date(data.scheduledTime)
      const conflict = await prisma.booking.findFirst({
        where: { pujariId: data.pujariId, scheduledTime: when, status: { in: [BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.ONGOING] } },
        select: { id: true },
      }).catch(() => null)
      if (conflict) return NextResponse.json({ success: false, error: "This time slot is no longer available for the selected pujari." }, { status: 409 })
    }
    let pujariId: string | undefined = data.pujariId || undefined
    if (pujariId) {
      const exists = await prisma.pujari.findUnique({ where: { id: pujariId }, select: { id: true, isVerified: true, acceptingBookings: true } }).catch(() => null)
      if (!exists || !exists.isVerified || !exists.acceptingBookings) pujariId = undefined
    }
    let serviceId: string | undefined = data.serviceId || undefined
    if (serviceId) {
      const svc = await prisma.service.findFirst({ where: { OR: [{ id: serviceId }, { slug: serviceId }] }, select: { id: true } }).catch(() => null)
      serviceId = svc?.id
    }
    // Idempotency: same key + same user returns the original response (prevents double-booking on retries)
    const idem = req.headers.get("idempotency-key")?.trim();
    const idemKey = idem ? `idem:booking:${session.id}:${idem.slice(0,128)}` : null;
    if (idemKey) {
      const { redisGet } = await import("@/lib/redis");
      const ex = await redisGet(idemKey);
      if (ex) { try { return NextResponse.json(JSON.parse(ex), { status: 201, headers: { "x-idempotent-replay": "1" } }) } catch {} }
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
        notes: (data.notes ?? data.ceremony ?? "").slice(0, 1000) || null,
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
    const payload = { success: true, booking }
    if (idemKey) { const { redisSet } = await import("@/lib/redis"); await redisSet(idemKey, JSON.stringify(payload), 60 * 60 * 24).catch(() => null) }
    return NextResponse.json(payload, { status: 201 })
  } catch (err) {
    console.error("[api/bookings POST]", err)
    return NextResponse.json(
      { success: false, error: "Could not create booking. Please try again." },
      { status: 503 }
    )
  }
}


const patchSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["cancel", "reschedule", "refund", "status", "assign"]),
  status: z.nativeEnum(BookingStatus).optional(),
  scheduledTime: z.string().datetime().optional(),
  date: z.string().optional(),
  time: z.string().optional(),
  pujariId: z.string().min(1).max(100).optional(),
})

export async function PATCH(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "bookings:patch", 60, 600); if (limited) return limited
    const json = await req.json().catch(() => null)
    const parsed = patchSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid request." }, { status: 400 })
    }
    const { id, action, status, scheduledTime, date, time } = parsed.data
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const existing = await prisma.booking.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })
    if (session.role === "devotee" && existing.customerId !== session.id) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    if (session.role === "pujari") {
      const profile = await prisma.pujari.findUnique({ where: { userId: session.id }, select: { id: true } }).catch(() => null)
      if (!profile || existing.pujariId !== profile.id) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
      }
    }

    if (action === "assign") {
      if (session.role !== "admin") return NextResponse.json({ success: false, error: "Only admin can assign a pujari." }, { status: 403 })
      if (existing.status === BookingStatus.COMPLETED || existing.status === BookingStatus.CANCELLED) {
        return NextResponse.json({ success: false, error: "This booking is already closed." }, { status: 400 })
      }
      const targetPujariId = parsed.data.pujariId
      if (!targetPujariId) return NextResponse.json({ success: false, error: "pujariId required" }, { status: 400 })
      const profile = await prisma.pujari.findUnique({ where: { id: targetPujariId }, select: { id: true, isVerified: true } }).catch(() => null)
      if (!profile) return NextResponse.json({ success: false, error: "Pujari not found" }, { status: 404 })
      if (!profile.isVerified) return NextResponse.json({ success: false, error: "Pujari is not verified yet." }, { status: 400 })
      if (existing.scheduledTime) {
        const conflict = await prisma.booking.findFirst({
          where: { pujariId: profile.id, scheduledTime: existing.scheduledTime, status: { in: [BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.ONGOING] }, id: { not: id } },
          select: { id: true },
        }).catch(() => null)
        if (conflict) return NextResponse.json({ success: false, error: "This pujari already has a booking at that time." }, { status: 409 })
      }
      const booking = await prisma.booking.update({ where: { id }, data: { pujariId: profile.id } })
      await auditLog({ actorId: session.id, actorRole: session.role, action: "booking.assign", entity: "Booking", entityId: id, meta: { pujariId: profile.id } })
      await notifyBookingCustomer(id, "Pujari assigned")
      return NextResponse.json({ success: true, booking })
    }
    if (action === "cancel") {
      if (existing.status === BookingStatus.COMPLETED) return NextResponse.json({ success: false, error: "Completed bookings cannot be cancelled." }, { status: 400 })
      const booking = await prisma.booking.update({ where: { id }, data: { status: BookingStatus.CANCELLED, notes: [existing.notes, "Cancelled by user"].filter(Boolean).join(" | ") } })
      await auditLog({ actorId: session.id, actorRole: session.role, action: "booking.cancel", entity: "Booking", entityId: id })
      await notifyBookingCustomer(id, "Cancelled")
      return NextResponse.json({ success: true, booking })
    }
    if (action === "reschedule") {
      if (existing.status === BookingStatus.COMPLETED || existing.status === BookingStatus.CANCELLED) {
        return NextResponse.json({ success: false, error: "This booking is already closed." }, { status: 400 })
      }
      let when: Date
      if (scheduledTime) {
        when = new Date(scheduledTime)
        if (Number.isNaN(when.getTime())) return NextResponse.json({ success: false, error: "Invalid scheduledTime." }, { status: 400 })
      } else if (date) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ success: false, error: "Invalid date format." }, { status: 400 })
        if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return NextResponse.json({ success: false, error: "Invalid time format." }, { status: 400 })
        const t = time ? "T" + time : "T09:00"
        when = new Date(date + t)
        if (Number.isNaN(when.getTime())) return NextResponse.json({ success: false, error: "Invalid date/time." }, { status: 400 })
      } else {
        return NextResponse.json({ success: false, error: "Provide scheduledTime or date/time." }, { status: 400 })
      }
      // Slot conflict guard for the pujari's new time
      if (existing.pujariId && when.getTime() !== (existing.scheduledTime ? new Date(existing.scheduledTime).getTime() : NaN)) {
        const conflict = await prisma.booking.findFirst({
          where: { pujariId: existing.pujariId, scheduledTime: when, status: { in: [BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.ONGOING] }, id: { not: id } },
          select: { id: true },
        }).catch(() => null)
        if (conflict) return NextResponse.json({ success: false, error: "This time slot is no longer available for the selected pujari." }, { status: 409 })
      }
      const booking = await prisma.booking.update({ where: { id }, data: { scheduledTime: when, notes: [existing.notes, "Rescheduled"].filter(Boolean).join(" | ") } })
      return NextResponse.json({ success: true, booking })
    }
    if (action === "refund") {
      const booking = await prisma.booking.update({ where: { id }, data: { refundRequested: true, notes: [existing.notes, "Refund requested"].filter(Boolean).join(" | ") } })
      await auditLog({ actorId: session.id, actorRole: session.role, action: "booking.refund_requested", entity: "Booking", entityId: id })
      // A captured (PAID) payment stays PAID until a refund is actually processed.
      await notifyBookingCustomer(id, "Refund Requested")
      return NextResponse.json({ success: true, booking, refundRequested: true })
    }
    if (action === "status" && status) {
      if (session.role === "devotee" && status !== BookingStatus.CANCELLED) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
      }
      if (session.role === "pujari" && status !== BookingStatus.CANCELLED) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
      }
      const booking = await prisma.booking.update({ where: { id }, data: { status } })
      await auditLog({ actorId: session.id, actorRole: session.role, action: "booking.status", entity: "Booking", entityId: id, meta: { status } })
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
