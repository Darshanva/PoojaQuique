import { create } from "zustand"
import { persist } from "zustand/middleware"

export type NotificationKind = "booking" | "wallet" | "pujari" | "loyalty" | "system" | "refund" | "support"
export interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  read: boolean
  kind: NotificationKind
  href?: string
}

interface NotificationsState {
  items: NotificationItem[]
  add: (n: Omit<NotificationItem, "id" | "time" | "read"> & { read?: boolean }) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clear: () => void
}

const seed: NotificationItem[] = [
  { id: "n1", title: "Booking confirmed", body: "Satyanarayan Puja - 5 Dec at 6:00 PM", time: "2h ago", read: false, kind: "booking", href: "/dashboard/bookings" },
  { id: "n2", title: "Pujari assigned", body: "Shri Sharma Ji accepted your request", time: "5h ago", read: false, kind: "pujari", href: "/dashboard/bookings" },
  { id: "n3", title: "Wallet top-up", body: "?1,200 was added to your wallet via UPI", time: "1d ago", read: true, kind: "wallet", href: "/dashboard/wallet" },
]

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set) => ({
      items: seed,
      add: (n) => set((s) => ({ items: [{ id: "n_" + Date.now() + "_" + Math.random().toString(36).slice(2,6), time: "Just now", read: n.read ?? false, ...n }, ...s.items].slice(0, 100) })),
      markRead: (id) => set((s) => ({ items: s.items.map((i) => i.id === id ? { ...i, read: true } : i) })),
      markAllRead: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
      clear: () => set({ items: [] }),
    }),
    { name: "pujaquick-notifications" }
  )
)
