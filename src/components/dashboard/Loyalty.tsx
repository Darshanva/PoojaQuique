"use client"

import * as React from "react"
import { Star } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"
import { useWalletStore } from "@/lib/wallet-store"
import { toast } from "@/lib/toast-store"

export function LoyaltyPoints({ embedded = false }: { embedded?: boolean } = {}) {
  const bookings = useBookingsStore((s) => s.bookings)
  const addFunds = useWalletStore((s) => s.addFunds)
  const [redeemed, setRedeemed] = React.useState(false)

  const completed = bookings.filter((b) => b.status === "completed").length
  // 100 points per completed ceremony (derived from real bookings)
  const points = completed * 100
  const progress = Math.min(100, Math.round((points / 1000) * 100))

  const redeem = async () => {
    if (points < 100) { toast.error("You need at least 100 points to redeem."); return }
    const r = await addFunds(100, "loyalty_redemption")
    if (!r.ok) { toast.error(r.error || "Could not redeem points."); return }
    setRedeemed(true)
    toast.success("₹100 wallet credit added.")
  }

  return (
    <div className={embedded ? "" : "max-w-2xl"}>
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-soft">
        {!embedded && <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Loyalty Points</h1>}
        <p className="text-[13px] text-muted-foreground mt-1">Earn 100 points for every completed ceremony. Redeem 100 points for ₹100 wallet credit.</p>

        <div className="mt-6 flex items-end gap-3">
          <span className="text-[56px] font-extrabold tracking-tight text-primary leading-none">{points.toLocaleString("en-IN")}</span>
          <span className="text-[13px] text-muted-foreground pb-2">points ({completed} completed booking{completed === 1 ? "" : "s"})</span>
        </div>

        <div className="mt-4">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">{points >= 1000 ? "Platinum tier achieved" : `${1000 - points} pts to Platinum tier`}</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={redeem}
            disabled={redeemed || points < 100}
            className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-[13px] font-semibold disabled:opacity-50"
          >
            {redeemed ? "Redeemed" : "Redeem 100 pts"}
          </button>
        </div>
        {redeemed && <p className="mt-3 text-[12px] text-success font-medium">₹100 wallet credit added to your wallet.</p>}
        {points < 100 && <p className="mt-3 text-[12px] text-muted-foreground">Complete a ceremony to earn your first 100 points.</p>}
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-6 shadow-soft">
        <h2 className="text-[15px] font-bold">Tiers</h2>
        <div className="mt-4 space-y-3">
          {[
            { name: "Silver", pts: 0, perk: "Standard booking support" },
            { name: "Gold", pts: 300, perk: "Priority pujari matching" },
            { name: "Platinum", pts: 1000, perk: "Dedicated pujari + wallet credit" },
          ].map((t) => (
            <div key={t.name} className="flex items-center justify-between rounded-xl border border-line p-3">
              <div className="flex items-center gap-2">
                <Star className="size-4 text-premium" />
                <span className="text-[14px] font-semibold text-foreground">{t.name}</span>
              </div>
              <span className="text-[12px] text-muted-foreground">{t.perk}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
