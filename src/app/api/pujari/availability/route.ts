import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const schema = z.object({
  isOnline: z.boolean().optional(),
  acceptingBookings: z.boolean().optional(),
  emergencyAvailable: z.boolean().optional(),
})

export async function GET() {
  try {
    const rows = await prisma.$queryRawUnsafe<Array<{ id: string; userId: string; isOnline: boolean; acceptingBookings: boolean; emergencyAvailable: boolean; city: string | null }>>(
      `SELECT "id","userId","isOnline","acceptingBookings","emergencyAvailable","city" FROM "Pujari"`
    )
    return NextResponse.json({ success: true, availability: rows })
  } catch (err) {
    console.error("[api/pujari/availability GET]", err)
    return NextResponse.json({ success: false, error: "Unavailable", availability: [] }, { status: 503 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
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
    return NextResponse.json({ success: true, availability: { id: pujari.id, isOnline, acceptingBookings, emergencyAvailable } })
  } catch (err) {
    console.error("[api/pujari/availability PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update availability" }, { status: 503 })
  }
}
