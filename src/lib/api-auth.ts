import { NextResponse } from "next/server"
import { getSessionUser, type SessionRole, type SessionUser } from "@/lib/auth-session"

export async function requireApiUser(roles?: SessionRole[]): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const user = await getSessionUser()
  if (!user) {
    return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) }
  }
  if (roles && !roles.includes(user.role)) {
    return { error: NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 }) }
  }
  return { user }
}
