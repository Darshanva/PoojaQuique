"use client"
import * as React from "react"
import { useWalletStore } from "@/lib/wallet-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import { useNotificationsStore } from "@/lib/notifications-store"
import { useBookingsStore } from "@/lib/bookings-store"
import { useSupportStore } from "@/lib/support-store"

export function StoreHydrator() {
  const hydrateWallet = useWalletStore((s) => s.hydrate)
  const hydrateWishlist = useWishlistStore((s) => s.hydrate)
  const hydrateNotifications = useNotificationsStore((s) => s.hydrate)
  const hydrateBookings = useBookingsStore((s) => s.hydrate)
  const hydrateSupport = useSupportStore((s) => s.hydrate)
  React.useEffect(() => { void hydrateWallet(); void hydrateWishlist(); void hydrateNotifications(); void hydrateBookings(); void hydrateSupport() }, [hydrateWallet, hydrateWishlist, hydrateNotifications, hydrateBookings, hydrateSupport])
  return null
}
