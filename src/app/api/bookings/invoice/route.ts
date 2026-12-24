import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { limitOr429 } from "@/lib/api-guard"

function esc(v: string) {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function inr(n: number) {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** Printable invoice/receipt for a booking (owner customer, assigned pujari, or admin). */
export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "bookings:invoice:get", 30, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  const id = (req.nextUrl.searchParams.get("id") || "").trim()
  if (!id || id.length > 100) return NextResponse.json({ success: false, error: "Booking id required" }, { status: 400 })

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      customer: { select: { name: true, email: true } },
      pujari: { select: { userId: true, user: { select: { name: true } } } },
      service: { select: { name: true } },
      payment: true,
    },
  }).catch(() => null)
  if (!booking) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })

  const allowed =
    session.role === "admin" ||
    session.id === booking.customerId ||
    session.id === booking.pujari?.userId
  if (!allowed) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })

  const amount = Number(booking.fare || 0)
  const paid = booking.payment?.status === "PAID"
  const ceremony = booking.service?.name || booking.notes || "Puja booking"
  const invoiceNo = "PQ-" + booking.id.slice(-8).toUpperCase()
  const issued = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
  const scheduled = booking.scheduledTime
    ? booking.scheduledTime.toLocaleString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "To be scheduled"

  const rows: Array<[string, string]> = [
    ["Invoice no", invoiceNo],
    ["Issued", issued],
    ["Booking ID", booking.id],
    ["Ceremony", ceremony],
    ["Customer", booking.customer?.name || "—"],
    ["Pujari", booking.pujari?.user?.name || "To be assigned"],
    ["Scheduled", scheduled],
    ["Venue / Address", booking.address || "—"],
    ["Booking status", booking.status],
    ["Payment status", booking.payment?.status || "PENDING"],
  ]
  if (booking.payment?.razorpayPaymentId) rows.push(["Payment ID", booking.payment.razorpayPaymentId])
  if (booking.payment?.razorpayOrderId) rows.push(["Order ID", booking.payment.razorpayOrderId])

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Invoice ${esc(invoiceNo)} — PujaQuick</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; margin: 0; color: #0f172a; background: #f6f7fb; }
  .wrap { max-width: 760px; margin: 24px auto; background: #fff; border: 1px solid #e6eaf2; border-radius: 16px; padding: 28px; }
  .head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; border-bottom: 2px solid #5847d6; padding-bottom: 16px; }
  .brand { font-size: 22px; font-weight: 800; } .brand span { color: #5847d6; }
  .muted { color: #64748b; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e6eaf2; font-size: 14px; overflow-wrap: anywhere; }
  th { color: #64748b; font-weight: 600; width: 34%; }
  .total { display: flex; justify-content: space-between; align-items: baseline; margin-top: 20px; background: #eef2ff; border-radius: 12px; padding: 16px; }
  .total .amt { font-size: 24px; font-weight: 800; color: #5847d6; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${paid ? "#d1fae5" : "#fef3c7"}; color: ${paid ? "#065f46" : "#92400e"}; }
  .actions { margin-top: 20px; display: flex; gap: 10px; }
  button { background: #5847d6; color: #fff; border: 0; border-radius: 10px; padding: 10px 18px; font-weight: 600; cursor: pointer; }
  @media print { body { background: #fff; } .wrap { border: 0; margin: 0; } .actions { display: none; } }
</style>
</head>
<body>
  <main class="wrap">
    <div class="head">
      <div>
        <div class="brand">Puja<span>Quick</span></div>
        <div class="muted">Your personal spiritual gateway<br />support@pujaquick.com</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:18px;font-weight:800">INVOICE</div>
        <div class="muted">${esc(invoiceNo)}</div>
        <div style="margin-top:6px"><span class="badge">${paid ? "PAID" : "PAYMENT PENDING"}</span></div>
      </div>
    </div>
    <table>
      ${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}
    </table>
    <div class="total">
      <span style="font-weight:700">Total amount</span>
      <span class="amt">${esc(inr(amount))}</span>
    </div>
    <p class="muted" style="margin-top:16px">This is a computer-generated receipt from PujaQuick. Payment is processed securely via Razorpay where shown above.</p>
    <p class="muted actions" style="margin-top:20px">Tip: press Ctrl+P (Windows) or Cmd+P (Mac) to print or save this invoice as PDF.</p>
  </main>
</body>
</html>`

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
