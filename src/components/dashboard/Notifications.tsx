"use client"

import * as React from "react"
import { Check, Trash2, ExternalLink } from "lucide-react"
import { useRouter } from "next/navigation"
import { useNotificationsStore, type NotificationItem } from "@/lib/notifications-store"

const kindIcon: Record<NotificationItem["kind"], string> = {
  booking: "??",
  wallet: "??",
  pujari: "??",
  loyalty: "?",
  system: "??",
  refund: "?",
  support: "??",
}

export function NotificationsPanel() {
  const router = useRouter()
  const { items, markRead, markAllRead, clear } = useNotificationsStore()
  const [openId, setOpenId] = React.useState<string | null>(null)

  const unread = items.filter((i) => !i.read).length

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Notifications</h1>
          <p className="text-[13px] text-muted-foreground mt-1">{unread} unread</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={markAllRead} className="h-10 px-4 rounded-xl border border-line bg-surface text-[13px] font-semibold inline-flex items-center gap-2">
            <Check className="size-4" /> Mark all read
          </button>
          <button onClick={clear} className="h-10 px-4 rounded-xl border border-line bg-surface text-[13px] font-semibold inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Trash2 className="size-4" /> Clear
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No notifications.</div>
        ) : items.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => { markRead(n.id); setOpenId((v) => (v === n.id ? null : n.id)) }}
            className="w-full text-left rounded-2xl border border-line bg-surface p-4 shadow-soft hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0 text-sm">{kindIcon[n.kind] || "??"}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-semibold text-foreground">{n.title}</p>
                  <span className="text-[11px] text-muted-foreground">{n.time}</span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground">{n.body}</p>
              </div>
              {!n.read && <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />}
            </div>
            {openId === n.id && n.href ? (
              <div className="mt-3 pl-12">
                <span onClick={(e) => { e.stopPropagation(); router.push(n.href!) }} className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline cursor-pointer">
                  Open <ExternalLink className="size-3" />
                </span>
              </div>
            ) : null}
          </button>
        ))}
      </div>

      <p className="text-center text-[11px] text-muted-foreground py-8">{items.length === 0 ? "You're all caught up." : "Notifications are stored in your account."}</p>
    </div>
  )
}
