import { create } from "zustand"
import { emitRealtime, getRealtimeSocket } from "@/lib/realtime"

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
    void fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ title: n.title, body: n.body, kind: n.kind, link: n.href }) }).catch(() => null)
    emitRealtime("notification:new", { title: n.title, body: n.body, kind: n.kind, href: n.href, at: Date.now() })
  },
  markRead: (id) => { set((s) => ({ items: s.items.map((i) => i.id === id ? { ...i, read: true } : i) })); void fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id }) }) },
  markAllRead: () => { set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })); void fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ markAllRead: true }) }) },
  clear: () => set({ items: [] }),
}))


let notification_socket_bound = false
if (typeof window !== "undefined" && !notification_socket_bound) {
  notification_socket_bound = true
  const socket = getRealtimeSocket()
  socket?.on("notification:new", (payload: unknown) => {
    const p = payload as { title?: string; body?: string; kind?: string; href?: string } | null
    if (!p?.title) return
    useNotificationsStore.setState((s) => {
      const title = p.title as string
      if (s.items.some((i) => i.title === title && i.body === (p.body || "") && i.time === "Just now")) return s
      const item: NotificationItem = { id: `rt_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, title, body: p.body || "", time: "Just now", read: false, kind: (p.kind as NotificationKind) || "system", href: p.href }
      return { items: [item, ...s.items].slice(0, 100) }
    })
  })
}
