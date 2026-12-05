import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { BookingStatus } from "@prisma/client"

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
    const { searchParams } = new URL(req.url)
    const customerId = searchParams.get("customerId")
    const pujariId = searchParams.get("pujariId")
    const status = searchParams.get("status") as BookingStatus | null

    const bookings = await prisma.booking.findMany({
      where: {
        ...(customerId ? { customerId } : {}),
        ...(pujariId ? { pujariId } : {}),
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
    const json = await req.json()
    const parsed = createSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const data = parsed.data
    const booking = await prisma.booking.create({
      data: {
        customerId: data.customerId,
        pujariId: data.pujariId,
        serviceId: data.serviceId,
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

    return NextResponse.json({ success: true, booking }, { status: 201 })
  } catch (err) {
    console.error("[api/bookings POST]", err)
    return NextResponse.json(
      {
        success: false,
        error: "Could not create booking. Demo mode uses local store.",
        demoFallback: true,
      },
      { status: 503 }
    )
  }
}
