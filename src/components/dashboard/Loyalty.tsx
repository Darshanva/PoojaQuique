"use client"

import * as React from "react"
import { Star } from "lucide-react"

export function LoyaltyPoints() {
  const [points] = React.useState(450)
  const [redeemed, setRedeemed] = React.useState(false)

  const redeem = () => {
    setRedeemed(true)
    // points redemption → wallet credit (UI level for now)
  }

  return (
    <div className="max-w-2xl">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
        <h1 className="text-[26px] font-extrabold tracking-tight">Loyalty Points</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Earn and redeem on every puja.</p>

        <div className="mt-6 flex items-end gap-3">
          <span className="text-[56px] font-extrabold tracking-tight text-primary leading-none">{points}</span>
          <span className="text-[13px] text-muted-foreground pb-2">points</span>
        </div>

        <div className="mt-4">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full w-[45%] rounded-full bg-primary" />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">550 pts to Platinum tier</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={redeem}
            disabled={redeemed}
            className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold disabled:opacity-50"
          >
            {redeemed ? "Redeemed ✓" : "Redeem 100 pts"}
          </button>
        </div>
        {redeemed && <p className="mt-3 text-[12px] text-success font-medium">₹100 wallet credit added.</p>}
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-soft">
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
