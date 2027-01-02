import { NextResponse } from "next/server"
export async function GET() {
  // lightweight health for uptime monitors
  return NextResponse.json({ ok: true, service: "pujaquick", ts: new Date().toISOString() })
}
