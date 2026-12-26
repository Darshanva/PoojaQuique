"use client"

import * as React from "react"
import { Banknote, CreditCard, Wallet as WalletIcon } from "lucide-react"
import { toast } from "@/lib/toast-store"

interface Payout {
  id: string
  amount: number
  method: string
  status: "processed" | "pending" | "failed"
  date: string
}

export function Payouts({ embedded = false }: { embedded?: boolean } = {}) {
  const [payouts, setPayouts] = React.useState<Payout[]>([])
  const [available, setAvailable] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [amount, setAmount] = React.useState("")

  const reload = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/pujari/payouts", { credentials: "include", cache: "no-store" })
      const data = await res.json().catch(() => null) as { success?: boolean; payouts?: Payout[]; available?: number } | null
      if (res.ok && data?.success) {
        setPayouts(data.payouts || [])
        setAvailable(Number(data.available || 0))
        setAmount(String(Math.floor(Number(data.available || 0))))
      }
    } finally { setLoading(false) }
  }, [])

  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])

  const requestPayout = async () => {
    const amt = Number(amount)
    if (!Number.isFinite(amt) || amt <= 0) { toast.error("Enter a valid payout amount."); return }
    const res = await fetch("/api/pujari/payouts", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ amount: amt }) }).catch(() => null)
    const data = await res?.json().catch(() => null) as { success?: boolean; error?: string } | null
    if (!res?.ok || !data?.success) { toast.error(data?.error || "Could not request payout."); return }
    toast.success("Payout requested.")
    await reload()
  }

  return (
    <div className={embedded ? "" : "max-w-4xl"}>
      <div className={embedded ? "flex flex-wrap items-center justify-end gap-2 mb-3" : "flex flex-wrap items-center justify-between gap-3 mb-6"}>
        {!embedded && <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Payouts</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Withdraw your earnings to your bank account. Available: ₹{available.toLocaleString("en-IN")}</p>
        </div>}
        <div className="flex items-center gap-2">
          <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (₹)" className="h-10 px-3 rounded-xl border border-line bg-surface text-sm w-36" aria-label="Payout amount" />
          <button
            onClick={() => void requestPayout()}
            disabled={loading || available <= 0}
            className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-[13px] font-semibold inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Banknote className="size-4" /> Request payout
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
        {loading && <p className="p-4 text-sm text-muted-foreground">Loading payouts...</p>}
        {!loading && payouts.length === 0 && <p className="p-4 text-sm text-muted-foreground">No payouts yet. Earnings from completed bookings will be available here.</p>}
        {payouts.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary grid place-items-center">
                {p.status === "processed" ? <CreditCard className="size-5" /> : <WalletIcon className="size-5" />}
              </div>
              <div>
                <p className="text-[14px] font-semibold text-foreground">₹{p.amount.toLocaleString("en-IN")}</p>
                <p className="text-[12px] text-muted-foreground">{p.method} · {p.date}</p>
              </div>
            </div>
            <span className={`pill ${p.status === "processed" ? "bg-success/10 text-success" : p.status === "pending" ? "bg-warning/10 text-warning" : "bg-danger/10 text-danger"}`}>
              {p.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
