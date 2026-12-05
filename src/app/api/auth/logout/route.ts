import { NextResponse } from "next/server"

/** Stateless logout for API clients. Client also clears localStorage session. */
export async function POST() {
  return NextResponse.json({ success: true })
}
