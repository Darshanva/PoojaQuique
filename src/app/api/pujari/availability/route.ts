import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { redisGet, redisSet, redisDel } from "@/lib/redis"

const schema = z.object({
  isOnline: z.boolean().optional(),
  acceptingBookings: z.boolean().optional(),
  emergencyAvailable: z.boolean().optional(),
})

export async function GET() {
  try {
    // Public availability directory: short Redis cache with in-memory
    // stampede protection. PATCH invalidates the key (30s TTL).
    const cached = await redisGet("cache:pujari-availability").catch(() => null)
    if (cached) {
      try {
        return NextResponse.json({ success: true, availability: JSON.parse(cached), cached: true })
      } catch { /* fall through to DB */ }
    }
    const rows = await prisma.pujari.findMany({
      select: {
        id: true, userId: true, isOnline: true, acceptingBookings: true,
        emergencyAvailable: true, city: true, ratingAvg: true, reviewCount: true,
        trustScore: true, isVerified: true, languages: true, specialities: true,
        basePrice: true, experienceYrs: true, bio: true, shopName: true,
        availability: { select: { dayOfWeek: true, startTime: true, endTime: true, isActive: true } },
        user: { select: { name: true } },
        services: { where: { isActive: true }, select: { name: true, fixedPrice: true, minPrice: true, maxPrice: true, service: { select: { name: true, slug: true } } } },
      },
      orderBy: { ratingAvg: "desc" },
    })
    const availability = rows.map((r) => ({
      ...r,
      name: r.user?.name ?? "Pujari",
      services: r.services.map((s) => s.name || s.service?.name).filter(Boolean) as string[],
      serviceRows: r.services,
    }))
    await redisSet("cache:pujari-availability", JSON.stringify(availability), 30).catch(() => null)
    return NextResponse.json({ success: true, availability })
  } catch (err) {
    console.error("[api/pujari/availability GET]", err)
    return NextResponse.json({ success: false, error: "Unavailable", availability: [] }, { status: 503 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "pujari:availability:patch", 60, 600); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })

    const { isOnline, acceptingBookings, emergencyAvailable } = parsed.data
    const rows = await prisma.$queryRawUnsafe<Array<{ id: string }>>(`SELECT "id" FROM "Pujari" WHERE "userId" = $1 LIMIT 1`, session.id)
    const pujari = rows[0]
    if (!pujari) return NextResponse.json({ success: false, error: "Pujari profile not found" }, { status: 404 })

    await prisma.$executeRawUnsafe(
      `UPDATE "Pujari" SET "isOnline" = COALESCE($1, "isOnline"), "acceptingBookings" = COALESCE($2, "acceptingBookings"), "emergencyAvailable" = COALESCE($3, "emergencyAvailable"), "updatedAt" = NOW() WHERE "id" = $4`,
      isOnline ?? null,
      acceptingBookings ?? null,
      emergencyAvailable ?? null,
      pujari.id
    )
    await redisDel("cache:pujari-availability").catch(() => null)
    return NextResponse.json({ success: true, availability: { id: pujari.id, isOnline, acceptingBookings, emergencyAvailable } })
  } catch (err) {
    console.error("[api/pujari/availability PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update availability" }, { status: 503 })
  }
}
