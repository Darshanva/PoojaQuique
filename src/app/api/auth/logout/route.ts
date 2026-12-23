import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { clearSessionCookie } from "@/lib/auth-session"

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "auth:logout:post", 60, 600); if (limited) return limited
    await clearSessionCookie()
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[api/auth/logout]", err)
    return NextResponse.json({ success: false, error: "Could not log out" }, { status: 500 })
  }
}
