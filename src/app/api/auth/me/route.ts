import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth-session"

export async function GET() {
  // Session probe called on public pages: unauthenticated is a normal
  // result here (200), not an error, to keep the console clean.
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ success: false, user: null })
  return NextResponse.json({ success: true, user })
}
