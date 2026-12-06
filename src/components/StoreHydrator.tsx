"use client"
import * as React from "react"
import { useWalletStore } from "@/lib/wallet-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import { useNotificationsStore } from "@/lib/notifications-store"

export function StoreHydrator() {
  const hydrateWallet = useWalletStore((s) => s.hydrate)
  const hydrateWishlist = useWishlistStore((s) => s.hydrate)
  const hydrateNotifications = useNotificationsStore((s) => s.hydrate)
  React.useEffect(() => { void hydrateWallet(); void hydrateWishlist(); void hydrateNotifications() }, [hydrateWallet, hydrateWishlist, hydrateNotifications])
  return null
}
