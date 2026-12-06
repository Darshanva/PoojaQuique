import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { id: true, name: true, email: true, phone: true, role: true, image: true, createdAt: true } })
  return NextResponse.json({ success: true, user })
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({})) as { name?: string; phone?: string; image?: string }
  const user = await prisma.user.update({ where: { id: session.id }, data: { ...(body.name ? { name: body.name } : {}), ...(body.phone ? { phone: body.phone } : {}), ...(body.image ? { image: body.image } : {}) }, select: { id: true, name: true, email: true, phone: true, role: true, image: true } })
  return NextResponse.json({ success: true, user })
}
