"use client"

import * as React from "react"
import { ShieldAlert } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"

interface FraudSignal {
  id: string
  user: string
  flag: string
  score: number
  status: "review" | "cleared" | "dismissed"
}

export function Fraud() {
  const bookings = useBookingsStore((s) => s.bookings)
  const [dismissed, setDismissed] = React.useState<Record<string, boolean>>({})
  const [payments, setPayments] = React.useState<Array<{ id: string; status?: string; userName?: string; amount?: number }>>([])

  React.useEffect(() => {
    fetch("/api/admin/payments", { credentials: "include", cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { payments?: Array<{ id: string; status?: string; userName?: string; amount?: number }> }) => { if (Array.isArray(d.payments)) setPayments(d.payments) })
      .catch(() => null)
  }, [])

  const signals = React.useMemo<FraudSignal[]>(() => {
    const out: FraudSignal[] = []
    // Failed payments
    for (const p of payments.filter((x) => x.status === "failed").slice(0, 5)) {
      out.push({ id: "pay_" + p.id, user: p.userName || "Customer", flag: "Failed payment ₹" + Number(p.amount || 0).toLocaleString("en-IN"), score: 65, status: dismissed["pay_" + p.id] ? "dismissed" : "review" })
    }
    // Refund-requested bookings
    for (const b of bookings.filter((x) => x.refundRequested).slice(0, 5)) {
      out.push({ id: "refund_" + b.id, user: b.customerName, flag: "Refund requested: " + b.ceremony, score: 55, status: dismissed["refund_" + b.id] ? "dismissed" : "review" })
    }
    // Rapid repeat bookings by same customer on same day
    const byDay = new Map<string, number>()
    for (const b of bookings) {
      if (!b.createdAt) continue
      const key = b.customerName + "|" + b.createdAt.slice(0, 10)
      byDay.set(key, (byDay.get(key) || 0) + 1)
    }
    for (const [key, count] of byDay.entries()) {
      if (count >= 3) {
        const user = key.split("|")[0]
        out.push({ id: "rapid_" + key, user, flag: `Rapid booking pattern (${count} bookings in one day)`, score: 82, status: dismissed["rapid_" + key] ? "dismissed" : "review" })
      }
    }
    return out
  }, [bookings, payments, dismissed])

  const dismiss = (id: string) => setDismissed((prev) => ({ ...prev, [id]: true }))

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Fraud Monitoring</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Signals derived from real payments and bookings.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
        {signals.length === 0 && <p className="p-4 text-sm text-muted-foreground">No fraud signals. Failed payments, refund requests, and rapid booking patterns will appear here.</p>}
        {signals.map((s) => (
          <div key={s.id} className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger grid place-items-center">
                <ShieldAlert className="size-5" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-foreground">{s.flag}</p>
                <p className="text-[12px] text-muted-foreground">{s.user} · risk score {s.score}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`pill ${s.status === "review" ? "bg-danger/10 text-danger" : "bg-muted text-muted-foreground"}`}>
                {s.status}
              </span>
              {s.status === "review" && (
                <button
                  onClick={() => dismiss(s.id)}
                  className="h-9 px-4 rounded-xl border border-line text-[12px] font-semibold"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
