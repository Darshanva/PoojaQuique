import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Coupon { code: string; label: string; type: "flat"|"percent"; value: number; minAmount: number; active: boolean }

export const COUPONS: Coupon[] = [
  { code: "PUJA100", label: "?100 off your first booking", type: "flat", value: 100, minAmount: 1000, active: true },
  { code: "FESTIVE10", label: "10% off festive bookings", type: "percent", value: 10, minAmount: 1500, active: true },
  { code: "FAMILY250", label: "?250 off family ceremonies", type: "flat", value: 250, minAmount: 2500, active: true },
]

interface OffersState {
  referralCode: string
  referredCount: number
  referralCredits: number
  appliedCoupon: string | null
  applyCoupon: (code: string, amount: number) => { ok: boolean; message: string; discount: number }
  clearCoupon: () => void
  markReferralShared: () => void
}

export function calcDiscount(code: string, amount: number): { ok: boolean; message: string; discount: number } {
  const c = COUPONS.find((x) => x.code.toLowerCase() === code.trim().toLowerCase() && x.active)
  if (!c) return { ok: false, message: "Invalid or expired coupon code.", discount: 0 }
  if (amount < c.minAmount) return { ok: false, message: `Minimum booking amount ?${c.minAmount} required.`, discount: 0 }
  const discount = c.type === "flat" ? c.value : Math.round((amount * c.value) / 100)
  return { ok: true, message: `${c.label} applied.`, discount }
}

export const useOffersStore = create<OffersState>()(
  persist(
    (set) => ({
      referralCode: "DARSHAN250",
      referredCount: 2,
      referralCredits: 500,
      appliedCoupon: null,
      applyCoupon: (code, amount) => {
        const r = calcDiscount(code, amount)
        if (r.ok) set({ appliedCoupon: code.toUpperCase() })
        return r
      },
      clearCoupon: () => set({ appliedCoupon: null }),
      markReferralShared: () => set((s) => ({ referredCount: s.referredCount })), // no-op counter bump only on real conversion; share tracked client-side
    }),
    { name: "pujaquick-offers" }
  )
)
