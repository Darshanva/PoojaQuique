"use client"

import * as React from "react"
import { Check } from "lucide-react"

interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  read: boolean
  kind: "booking" | "wallet" | "pujari" | "loyalty" | "system"
}

const INITIAL: NotificationItem[] = [
  {
    id: "n1",
    title: "Booking confirmed",
    body: "Satyanarayan Puja · 5 Dec at 6:00 PM",
    time: "2h ago",
    read: false,
    kind: "booking",
  },
  {
    id: "n2",
    title: "Pujari assigned",
    body: "Shri Sharma Ji accepted your request",
    time: "5h ago",
    read: false,
    kind: "pujari",
  },
  {
    id: "n3",
    title: "Wallet top-up",
    body: "₹1,200 was added to your wallet via UPI",
    time: "1d ago",
    read: true,
    kind: "wallet",
  },
]

const kindIcon: Record<NotificationItem["kind"], string> = {
  booking: "📅",
  wallet: "💳",
  pujari: "⏱",
  loyalty: "⭐",
  system: "🔔",
}

export function NotificationsPanel() {
  const [items, setItems] = React.useState<NotificationItem[]>(INITIAL)
  const [openId, setOpenId] = React.useState<string | null>(null)

  const unread = items.filter((i) => !i.read).length

  const markAllRead = () => {
    setItems((prev) => prev.map((i) => ({ ...i, read: true })))
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Notifications</h1>
          <p className="text-[13px] text-muted-foreground mt-1">{unread} unread</p>
        </div>
        <button
          onClick={markAllRead}
          className="h-10 px-4 rounded-xl border border-line bg-surface text-[13px] font-semibold inline-flex items-center gap-2"
        >
          <Check className="size-4" /> Mark all read
        </button>
      </div>

      <div className="space-y-3">
        {items.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setOpenId((v) => (v === n.id ? null : n.id))}
            className="w-full text-left rounded-2xl border border-line bg-surface p-4 shadow-soft hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">{kindIcon[n.kind]}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-semibold text-foreground">{n.title}</p>
                  <span className="text-[11px] text-muted-foreground">{n.time}</span>
                </div>
                <p className="text-[13px] text-muted-foreground mt-0.5">{n.body}</p>
              </div>
              {!n.read && <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />}
            </div>
            {openId === n.id ? (
              <p className="mt-3 pl-12 text-[12px] font-medium text-primary">
                Details synced to your PujaQuick account.
              </p>
            ) : null}
          </button>
        ))}
      </div>

      <p className="text-center text-[11px] text-muted-foreground py-8">You&apos;re all caught up ✨</p>
    </div>
  )
}
