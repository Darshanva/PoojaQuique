"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useOffersStore, COUPONS, calcDiscount } from "@/lib/offers-store"
import { toast } from "@/lib/toast-store"
import { Gift, Copy, Share2, TicketPercent, BadgeCheck } from "lucide-react"

export function ReferralsPanel() {
  const { referralCode, referredCount, referralCredits, appliedCoupon, applyCoupon, clearCoupon } = useOffersStore()
  const [code, setCode] = React.useState("")
  const [amount, setAmount] = React.useState("2500")

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(referralCode); toast.success("Referral code copied.") }
    catch { toast.error("Copy failed. Please copy manually: " + referralCode) }
  }

  const share = async () => {
    const text = `Use my PujaQuick referral code ${referralCode} to book trusted pujas.`
    if (navigator.share) { try { await navigator.share({ title: "PujaQuick", text }); toast.success("Shared.") } catch { /* user cancelled */ } }
    else { await copyCode() }
  }

  const apply = () => {
    const amt = Number(amount) || 0
    const r = applyCoupon(code, amt)
    if (r.ok) toast.success(r.message); else toast.error(r.message)
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight flex items-center gap-2"><Gift className="size-6 text-primary" />Referrals & Offers</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Invite friends, earn credits, and apply coupons to bookings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft"><p className="text-sm text-muted-foreground">Referral code</p><p className="font-heading text-2xl font-bold mt-1">{referralCode}</p><div className="flex gap-2 mt-4"><Button size="sm" variant="outline" onClick={copyCode} className="gap-1"><Copy className="size-3.5" />Copy</Button><Button size="sm" onClick={share} className="gap-1"><Share2 className="size-3.5" />Share</Button></div></div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft"><p className="text-sm text-muted-foreground">Friends referred</p><p className="font-heading text-2xl font-bold mt-1">{referredCount}</p><p className="text-xs text-muted-foreground mt-2">Credits are added after a friend&apos;s first completed booking.</p></div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft"><p className="text-sm text-muted-foreground">Referral credits</p><p className="font-heading text-2xl font-bold mt-1">?{referralCredits.toLocaleString("en-IN")}</p><p className="text-xs text-muted-foreground mt-2">Usable on eligible bookings.</p></div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft space-y-4">
        <div className="flex items-center gap-2"><TicketPercent className="size-5 text-primary" /><h2 className="font-heading text-lg font-semibold">Apply a coupon</h2></div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter coupon code" className="sm:max-w-xs" />
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Booking amount" type="number" className="sm:max-w-[180px]" />
          <Button onClick={apply}>Apply</Button>
          {appliedCoupon && <Button variant="outline" onClick={() => { clearCoupon(); setCode(""); toast.info("Coupon removed.") }}>Remove</Button>}
        </div>
        {appliedCoupon && <p className="text-sm text-success flex items-center gap-1"><BadgeCheck className="size-4" />Applied: {appliedCoupon}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <h2 className="font-heading text-lg font-semibold mb-3">Available coupons</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COUPONS.map((c) => {
            const _r = calcDiscount(c.code, Number(amount) || 2500)
            return (
              <div key={c.code} className="rounded-xl border border-line p-4 bg-canvas/60">
                <div className="flex items-center justify-between gap-2">
                  <p className="break-all font-semibold tracking-wide text-foreground">{c.code}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${c.active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>{c.active ? "Active" : "Inactive"}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{c.label}</p>
                <p className="text-xs text-muted-foreground mt-1">Min booking ?{c.minAmount.toLocaleString("en-IN")}</p>
                <Button size="sm" variant="outline" className="mt-3" onClick={() => { setCode(c.code); const rr = applyCoupon(c.code, Number(amount)||2500); if (rr.ok) toast.success(rr.message); else toast.error(rr.message) }}>Apply code</Button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
