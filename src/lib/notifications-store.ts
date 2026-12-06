import { create } from "zustand"

export type NotificationKind = "booking" | "wallet" | "pujari" | "loyalty" | "system" | "refund" | "support"
export interface NotificationItem { id: string; title: string; body: string; time: string; read: boolean; kind: NotificationKind; href?: string }

interface NotificationsState {
  items: NotificationItem[]
  hydrated: boolean
  hydrate: () => Promise<void>
  add: (n: Omit<NotificationItem, "id" | "time" | "read"> & { read?: boolean }) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clear: () => void
}

export const useNotificationsStore = create<NotificationsState>()((set) => ({
  items: [],
  hydrated: false,
  hydrate: async () => {
    try {
      const res = await fetch("/api/notifications", { credentials: "include", cache: "no-store" })
      const data = await res.json() as { items?: Array<{ id: string; title: string; body?: string; read: boolean; link?: string; kind?: string; createdAt: string }> }
      set({ hydrated: true, items: (data.items || []).map((n) => ({ id: n.id, title: n.title, body: n.body || "", time: new Date(n.createdAt).toLocaleString("en-IN"), read: n.read, kind: (n.kind as NotificationKind) || "system", href: n.link || undefined })) })
    } catch { set({ hydrated: true }) }
  },
  add: (n) => {
    const item: NotificationItem = { id: `tmp_${Date.now()}`, time: "Just now", read: n.read ?? false, title: n.title, body: n.body, kind: n.kind, href: n.href }
    set((s) => ({ items: [item, ...s.items].slice(0, 100) }))
    void fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ title: n.title, body: n.body, kind: n.kind, link: n.href }) })
  },
  markRead: (id) => { set((s) => ({ items: s.items.map((i) => i.id === id ? { ...i, read: true } : i) })); void fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id }) }) },
  markAllRead: () => { set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })); void fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ markAllRead: true }) }) },
  clear: () => set({ items: [] }),
}))
