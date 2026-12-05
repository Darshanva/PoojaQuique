"use client"

import * as React from "react"
import { Banknote, CreditCard, Wallet as WalletIcon } from "lucide-react"

interface Payout {
  id: string
  amount: number
  method: string
  status: "processed" | "pending" | "failed"
  date: string
}

const INITIAL: Payout[] = [
  { id: "p1", amount: 8200, method: "Bank transfer", status: "processed", date: "2026-12-01" },
  { id: "p2", amount: 12500, method: "Bank transfer", status: "pending", date: "2026-12-05" },
]

export function Payouts() {
  const [payouts, setPayouts] = React.useState<Payout[]>(INITIAL)

  const requestPayout = () => {
    setPayouts((prev) => [
      { id: `p${Date.now()}`, amount: 12500, method: "Bank transfer", status: "pending", date: new Date().toISOString().slice(0, 10) },
      ...prev,
    ])
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Payouts</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Withdraw your earnings to your bank account.</p>
        </div>
        <button
          onClick={requestPayout}
          className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold inline-flex items-center gap-2"
        >
          <Banknote className="size-4" /> Request payout · ₹12,500
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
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
