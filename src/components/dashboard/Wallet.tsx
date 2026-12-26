"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet as WalletIcon } from "lucide-react"
import { useWalletStore } from "@/lib/wallet-store"

export function Wallet({ embedded = false }: { embedded?: boolean } = {}) {
  const { balance, transactions, addFunds, withdraw } = useWalletStore()
  const [notice, setNotice] = React.useState<{ kind: "success" | "error"; text: string } | null>(null)

  const flash = (kind: "success" | "error", text: string) => {
    setNotice({ kind, text })
    window.setTimeout(() => setNotice(null), 3000)
  }

  const handleAdd = async (amount: number) => {
    const r = await addFunds(amount, "wallet_topup")
    flash(r.ok ? "success" : "error", r.ok ? `₹${amount.toLocaleString("en-IN")} added to your wallet.` : (r.error || "Could not add money."))
  }

  const handleWithdraw = async (amount: number) => {
    if (await withdraw(amount)) {
      flash("success", `₹${amount.toLocaleString("en-IN")} withdrawn from your wallet.`)
    } else {
      flash("error", "Insufficient balance for this withdrawal.")
    }
  }

  return (
    <div className={embedded ? "" : "max-w-4xl"}>
      {!embedded && <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Wallet</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Add money, withdraw funds and track every transaction.
          </p>
        </div>
        <span className="pill bg-success/10 text-success">Active</span>
      </div>}

      {notice ? (
        <div
          className={cn(
            "mb-4 rounded-xl border px-4 py-3 text-sm font-medium",
            notice.kind === "success"
              ? "border-success/20 bg-success/10 text-success"
              : "border-danger/20 bg-danger/10 text-danger"
          )}
        >
          {notice.text}
        </div>
      ) : null}

      <div className="card p-4 sm:p-6 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-primary/10 text-primary grid place-items-center">
            <WalletIcon className="size-5" />
          </span>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Available balance</p>
            <p className="text-[26px] sm:text-[34px] font-extrabold tracking-tight leading-none mt-1">
              ₹{balance.toLocaleString("en-IN")}
              <span className="text-[15px] text-muted-foreground font-semibold">.00</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-6">
          {[500, 1000, 2500, 5000].map((amount) => (
            <Button key={amount} onClick={() => handleAdd(amount)} className="h-10">
              <Plus className="size-4 mr-1" />₹{amount.toLocaleString("en-IN")}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-[11px] font-semibold text-muted-foreground">Withdraw:</span>
          {[500, 1000, 2500].map((amount) => (
            <button
              key={amount}
              onClick={() => handleWithdraw(amount)}
              className="h-8 px-3 rounded-lg border border-line bg-surface text-[12px] font-semibold hover:bg-muted"
            >
              ₹{amount.toLocaleString("en-IN")}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-[15px] font-bold">Recent transactions</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Your latest wallet activity</p>
        </div>
        <div className="divide-y divide-line">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex items-center gap-3 px-5 py-3.5">
              <span
                className={cn(
                  "w-9 h-9 rounded-lg grid place-items-center shrink-0",
                  tx.type === "credit" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                )}
              >
                {tx.type === "credit" ? (
                  <ArrowDownLeft className="size-4" />
                ) : (
                  <ArrowUpRight className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-foreground truncate">{tx.description}</p>
                <p className="text-[11px] text-muted-foreground">{tx.date}</p>
              </div>
              <p
                className={cn(
                  "text-[13px] font-bold",
                  tx.type === "credit" ? "text-success" : "text-foreground"
                )}
              >
                {tx.type === "credit" ? "+" : "−"}₹{tx.amount.toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
