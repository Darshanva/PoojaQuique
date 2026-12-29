"use client"

import { CalendarDays, Heart, Wallet as WalletIcon } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"
import { useWalletStore } from "@/lib/wallet-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import { HashScroll, HubKpi, HubSection } from "@/components/dashboard/HubPrimitives"
import { Bookings } from "@/components/dashboard/Bookings"
import { Wallet } from "@/components/dashboard/Wallet"
import { Wishlist } from "@/components/dashboard/Wishlist"

export function CustomerMyPujaHub() {
  const bookings = useBookingsStore((s) => s.bookings)
  const balance = useWalletStore((s) => s.balance)
  const wishlistCount = useWishlistStore((s) => s.items.length)
  const upcoming = bookings.filter((b) => b.status === "pending" || b.status === "accepted" || b.status === "ongoing").length

  return (
    <div className="space-y-5">
      <HashScroll />

      <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-3">
        <HubKpi
          label="Upcoming Bookings"
          value={String(upcoming)}
          hint={`${bookings.length} total`}
          tone="primary"
          icon={<CalendarDays className="size-4" />}
        />
        <HubKpi
          label="Wallet Balance"
          value={`₹${balance.toLocaleString("en-IN")}`}
          hint="Available credit"
          tone="success"
          icon={<WalletIcon className="size-4" />}
        />
        <HubKpi
          label="Saved Services"
          value={String(wishlistCount)}
          hint="In your wishlist"
          tone="premium"
          icon={<Heart className="size-4" />}
        />
      </div>

      <HubSection
        id="bookings"
        title="My Bookings"
        subtitle="Upcoming ceremonies and booking history — track, reschedule or cancel"
      >
        <Bookings embedded />
      </HubSection>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <HubSection
          id="wallet"
          title="Wallet"
          subtitle="Balance, add money and transaction history"
        >
          <Wallet embedded />
        </HubSection>

        <HubSection
          id="wishlist"
          title="Wishlist"
          subtitle="Ceremonies saved for later"
        >
          <Wishlist embedded />
        </HubSection>
      </div>
    </div>
  )
}
