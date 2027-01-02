/* eslint-disable @next/next/no-img-element */
"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { useSearchParams } from "next/navigation"
import { Send, MessageSquare, ImagePlus, Check, CheckCheck, ArrowLeft, Search, Video } from "lucide-react"
import { toast } from "@/lib/toast-store"
import { useAuth } from "@/components/auth/AuthProvider"
import { useChatStore, type ChatMessage } from "@/lib/chat-store"
import { emitRealtime, getRealtimeSocket } from "@/lib/realtime"
import { cn } from "@/lib/utils"

const VideoCall = dynamic(() => import("@/components/chat/VideoCall").then((m) => m.VideoCall), { ssr: false })

type InboxItem = {
  id: string
  otherUserId: string
  otherName: string
  otherImage?: string | null
  otherRole?: string
  lastText: string
  lastSenderId?: string | null
  lastAt: string
  unread: number
}

const AVATAR_COLORS = ["bg-primary", "bg-secondary", "bg-premium", "bg-success", "bg-warning", "bg-danger"]

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?"
}

function avatarColor(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

function Avatar({ name, image, className }: { name: string; image?: string | null; className?: string }) {
  if (image) {
    return <img src={image} alt={name} className={cn("shrink-0 rounded-full object-cover", className)} />
  }
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-full font-semibold text-on-status", avatarColor(name), className)}>
      {initials(name)}
    </span>
  )
}

function formatInboxTime(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const sameDay = d.toDateString() === now.toDateString()
  if (sameDay) return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  if (now.getTime() - d.getTime() < 7 * 24 * 3600 * 1000) return d.toLocaleDateString("en-IN", { weekday: "short" })
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
}

function dayKey(iso: string) {
  return new Date(iso).toDateString()
}

function dayLabel(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) return "Today"
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export function Chat() {
  const params = useSearchParams()
  const { user } = useAuth()
  const me = user?.id || "guest"
  const myName = user?.name || "You"

  // No fake defaults: a thread exists only when a real counterpart is chosen
  // (deep link ?with=<userId>, inbox click, or auto-open of latest on desktop).
  const [activeWith, setActiveWith] = React.useState<string | null>(params.get("with"))
  const [activeName, setActiveName] = React.useState(params.get("name") || "")
  const [inbox, setInbox] = React.useState<InboxItem[]>([])
  const [inboxQuery, setInboxQuery] = React.useState("")
  // Mobile/tablet: single-pane (inbox OR thread). Desktop (lg+) shows both.
  const [mobileThread, setMobileThread] = React.useState(() => Boolean(params.get("with")))
  const pickedRef = React.useRef(Boolean(params.get("with")))
  const [call, setCall] = React.useState<null | { stage: "incoming"; offer: RTCSessionDescriptionInit; fromName: string } | { stage: "active"; role: "caller" | "callee"; offer?: RTCSessionDescriptionInit | null }>(null)
  const callRef = React.useRef(call)
  React.useEffect(() => { callRef.current = call }, [call])
  const autoStartedRef = React.useRef(false)
  const inboxSeededRef = React.useRef(false)

  const hasThread = Boolean(activeWith && activeWith !== me && me !== "guest")
  const conversationId = hasThread ? [me, activeWith!].sort().join("__") : ""

  const { conversations, ensureConversation, send, markRead, getMessages } = useChatStore()

  const loadInbox = React.useCallback(async () => {
    if (!user || me === "guest") return
    try {
      const r = await fetch("/api/chat/conversations?limit=50", { credentials: "include", cache: "no-store" })
      const d = (await r.json().catch(() => null)) as { success?: boolean; conversations?: InboxItem[] } | null
      if (!d?.success || !Array.isArray(d.conversations)) return
      setInbox(d.conversations)
      // Desktop convenience: open the most recent conversation once.
      if (!inboxSeededRef.current) {
        inboxSeededRef.current = true
        if (!pickedRef.current && d.conversations.length > 0 && typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) {
          setActiveWith(d.conversations[0].otherUserId)
          setActiveName(d.conversations[0].otherName)
        }
      }
    } catch { /* ignore */ }
  }, [user, me])

  React.useEffect(() => { queueMicrotask(() => { void loadInbox() }) }, [loadInbox])

  const [text, setText] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const endRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!hasThread) return
    ensureConversation(conversationId, me, activeWith!, myName, activeName)
    markRead(conversationId, me)
  }, [conversationId, me, activeWith, myName, activeName, ensureConversation, markRead, hasThread])

  const [nextCursor, setNextCursor] = React.useState<string | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)
  const loadMessages = React.useCallback(async (before?: string, silent = false) => {
    if (!user || me === "guest" || !conversationId) return
    if (before) setLoadingMore(true); else if (!silent) setLoading(true)
    try {
      const qs = new URLSearchParams({ conversationId, limit: "50", ...(before ? { before } : {}) })
      const r = await fetch(`/api/chat?${qs.toString()}`, { credentials: "include", cache: "no-store" })
      const d = await r.json().catch(() => null) as { success?: boolean; messages?: ChatMessage[]; nextCursor?: string | null } | null
      if (!d?.success || !Array.isArray(d.messages)) return
      useChatStore.setState((s) => {
        const fetched = d.messages!
        // Drop optimistic copies the server now confirms (same sender+text)
        const confirmed = new Set(fetched.map((m) => `${m.senderId}|${m.text}|${m.image || ""}`))
        const merged = s.messages.filter(
          (m) => !(m.id.startsWith("m_") && m.conversationId === conversationId && confirmed.has(`${m.senderId}|${m.text}|${m.image || ""}`))
        )
        const byId = new Map(fetched.map((m) => [m.id, m]))
        const existing = new Set(merged.map((m) => m.id))
        const out = merged.map((m) => byId.get(m.id) || m)
        for (const m of fetched) if (!existing.has(m.id)) out.push(m)
        return { messages: out }
      })
      if (!before) setNextCursor(d.nextCursor || null)
    } catch { /* ignore */ }
    finally { setLoading(false); setLoadingMore(false) }
  }, [conversationId, me, user])

  React.useEffect(() => { queueMicrotask(() => { void loadMessages() }) }, [loadMessages])

  // Join the realtime room for this thread; re-join automatically on reconnect
  React.useEffect(() => {
    if (!hasThread || !conversationId) return
    const socket = getRealtimeSocket()
    if (!socket) return
    const joinRoom = () => { socket.emit("join", conversationId) }
    joinRoom()
    socket.on("connect", joinRoom)
    return () => { socket.off("connect", joinRoom) }
  }, [conversationId, hasThread])

  // Incoming video call ringing (only when this thread is open and no call active)
  React.useEffect(() => {
    if (!hasThread || !conversationId) return
    const socket = getRealtimeSocket()
    if (!socket) return
    const onOffer = (payload: unknown) => {
      const p = payload as { room?: string; offer?: RTCSessionDescriptionInit; fromName?: string } | null
      if (!p || p.room !== conversationId || !p.offer) return
      if (callRef.current) return
      setCall({ stage: "incoming", offer: p.offer, fromName: p.fromName || "Caller" })
    }
    socket.on("call:offer", onOffer)
    return () => { socket.off("call:offer", onOffer) }
  }, [conversationId, hasThread])

  // Deep-link autostart: /dashboard/chat?with=<userId>&call=1 (from profile/search Video buttons)
  React.useEffect(() => {
    if (params.get("call") !== "1" || !hasThread || call || autoStartedRef.current) return
    autoStartedRef.current = true
    queueMicrotask(() => setCall({ stage: "active", role: "caller" }))
  }, [params, hasThread, call])

  // Delivery fallback: poll for new messages + inbox (covers sleeping socket server)
  React.useEffect(() => {
    if (!user || me === "guest") return
    const t = window.setInterval(() => {
      if (document.hidden) return
      void loadInbox()
      if (conversationId) void loadMessages(undefined, true)
    }, 10000)
    return () => window.clearInterval(t)
  }, [user, me, conversationId, loadInbox, loadMessages])

  const thread = hasThread ? getMessages(conversationId) : []
  const threadLen = thread.length
  React.useEffect(() => {
    if (!user || me === "guest" || !conversationId) return
    void fetch("/api/chat", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ conversationId }) }).catch(() => null)
  }, [conversationId, me, user, threadLen])

  const inboxMatch = inbox.find((c) => c.otherUserId === activeWith)
  const storeConv = conversations.find((c) => c.id === conversationId)
  const theirName = inboxMatch?.otherName || activeName || storeConv?.titles[me] || "Chat"
  const theirImage = inboxMatch?.otherImage || null
  const theirRole = inboxMatch?.otherRole || ""
  const totalUnread = inbox.reduce((sum, c) => sum + (c.unread || 0), 0)

  React.useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [thread.length, conversationId])

  const pickConversation = (c: InboxItem) => {
    pickedRef.current = true
    setActiveWith(c.otherUserId)
    setActiveName(c.otherName)
    setMobileThread(true)
  }

  const replaceOptimistic = (tempId: string | null, persisted: ChatMessage) => {
    useChatStore.setState((s) => ({
      messages: s.messages.map((m) => (m.id === tempId ? persisted : m)),
    }))
  }
  const removeOptimistic = (tempId: string | null) => {
    if (!tempId) return
    useChatStore.setState((s) => ({ messages: s.messages.filter((m) => m.id !== tempId) }))
  }
  const markFailed = (tempId: string | null) => {
    if (!tempId) return
    useChatStore.setState((s) => ({
      messages: s.messages.map((m) => (m.id === tempId ? { ...m, failed: true } : m)),
    }))
  }

  // Persist an optimistic message; on failure keep it visible as failed (tap to resend)
  // instead of silently dropping it — nothing the user typed is ever lost on refresh-error.
  const deliver = async (tempId: string | null, payload: { text: string; imageUrl?: string }) => {
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ conversationId, recipientId: activeWith, ...payload }) })
      const data = await res.json().catch(() => null) as { success?: boolean; message?: ChatMessage; error?: string } | null
      if (data?.success && data.message) {
        replaceOptimistic(tempId, data.message)
        // Broadcast only the persisted message so the other side gets exactly one copy
        emitRealtime("chat:message", data.message)
        void loadInbox()
        return true
      }
      markFailed(tempId)
      toast.error(data?.error ? `Couldn't send: ${data.error}` : "Couldn't send message. Tap it to resend.")
      return false
    } catch {
      markFailed(tempId)
      toast.error("Couldn't send message. Check your connection — tap the message to resend.")
      return false
    }
  }

  const submit = async () => {
    const value = text.trim()
    if (!value || !hasThread) return
    setText("")
    const tempId = send(conversationId, me, myName, value)
    await deliver(tempId, { text: value })
  }

  const resend = async (m: ChatMessage) => {
    if (!hasThread) return
    removeOptimistic(m.id)
    const tempId = send(conversationId, me, myName, m.text, m.image)
    await deliver(tempId, m.image ? { text: m.text, imageUrl: m.image } : { text: m.text })
  }

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !hasThread) return
    if (file.size > 4 * 1024 * 1024) { toast.error("Image must be 4MB or smaller."); return }
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("folder", "chat")
      const up = await fetch("/api/uploads", { method: "POST", body: fd, credentials: "include" })
      const ud = await up.json().catch(() => null) as { success?: boolean; url?: string } | null
      const image = ud?.success && ud.url ? ud.url : ""
      if (!image) { toast.error("Image upload failed. Please try again."); return }
      const tempId = send(conversationId, me, myName, "", image)
      await deliver(tempId, { text: "", imageUrl: image })
    } catch { toast.error("Couldn't send image. Check your connection.") }
  }

  const filteredInbox = inbox.filter((c) => !inboxQuery.trim() || c.otherName.toLowerCase().includes(inboxQuery.trim().toLowerCase()))

  // Group messages by day for WhatsApp-style date separators
  const groups: Array<{ key: string; label: string; items: ChatMessage[] }> = []
  for (const m of thread) {
    const key = dayKey(m.createdAt)
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.items.push(m)
    else groups.push({ key, label: dayLabel(m.createdAt), items: [m] })
  }

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-6xl lg:h-[calc(100dvh-11rem)] lg:max-h-[760px] lg:min-h-[520px] lg:grid-cols-[320px_minmax(0,1fr)] lg:overflow-hidden lg:rounded-2xl lg:border lg:border-line lg:bg-card lg:shadow-soft">
      {/* Inbox pane */}
      <div className={cn("flex min-h-0 flex-col bg-card lg:border-r lg:border-line", mobileThread && "hidden lg:flex")}>
        <div className="border-b border-line px-4 pb-3 pt-4">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-extrabold tracking-tight sm:text-[26px]">Messages</h1>
            {totalUnread > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground" aria-label={`${totalUnread} unread`}>
                {totalUnread > 99 ? "99+" : totalUnread}
              </span>
            )}
          </div>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={inboxQuery}
              onChange={(e) => setInboxQuery(e.target.value)}
              placeholder="Search chats"
              aria-label="Search chats"
              className="h-10 w-full rounded-full border border-line bg-canvas/70 pl-9 pr-4 text-base outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20 sm:text-sm"
            />
          </div>
        </div>
        <div className="max-h-[calc(100dvh-15rem-max(84px,env(safe-area-inset-bottom,0px)+72px))] flex-1 overflow-y-auto overscroll-contain p-2 lg:max-h-none lg:pb-2">
          {filteredInbox.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <span className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-primary/10 text-primary"><MessageSquare className="size-7" /></span>
              <p className="text-sm font-semibold text-foreground">{inbox.length === 0 ? "No conversations yet" : "No chats match your search"}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {inbox.length === 0 ? "Start a chat from a pujari profile, or open a booking and tap Message." : "Try a different name."}
              </p>
              {inbox.length === 0 && (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <a href="/search" className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover">
                    Find a pujari
                  </a>
                  <a href={user?.role === "pujari" ? "/dashboard/pujari/bookings-earnings#booking-requests" : "/dashboard/my-puja-hub#bookings"} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground hover:bg-muted">
                    My bookings
                  </a>
                </div>
              )}
            </div>
          ) : filteredInbox.map((c) => {
            const active = c.otherUserId === activeWith
            const mine = c.lastSenderId === me
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => pickConversation(c)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "flex min-h-[68px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/60",
                  active && "bg-primary/10 hover:bg-primary/10"
                )}
              >
                <Avatar name={c.otherName} image={c.otherImage} className="size-12 text-base" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-[15px]", c.unread > 0 ? "font-bold text-foreground" : "font-semibold text-foreground")}>{c.otherName}</span>
                    <span className={cn("shrink-0 text-[11px]", c.unread > 0 ? "font-semibold text-primary" : "text-muted-foreground")}>{formatInboxTime(c.lastAt)}</span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className={cn("truncate text-[13px]", c.unread > 0 ? "font-medium text-foreground" : "text-muted-foreground")}>
                      {mine ? "You: " : ""}{c.lastText || "No messages yet"}
                    </span>
                    {c.unread > 0 && (
                      <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">{c.unread > 99 ? "99+" : c.unread}</span>
                    )}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Thread pane */}
      <div className={cn("flex h-[calc(100dvh-9rem-max(84px,env(safe-area-inset-bottom,0px)+72px))] min-h-[420px] min-w-0 flex-col bg-card lg:h-auto lg:min-h-0", !mobileThread && "hidden lg:flex")}>
        {hasThread ? (
          <>
            <div className="flex items-center gap-2 border-b border-line px-3 py-2.5 sm:px-4">
              <button type="button" onClick={() => setMobileThread(false)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-muted lg:hidden" aria-label="Back to inbox">
                <ArrowLeft className="size-5" />
              </button>
              <Avatar name={theirName} image={theirImage} className="size-10 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-foreground">{theirName}</p>
                {theirRole && <p className="truncate text-[11px] capitalize text-muted-foreground">{theirRole === "devotee" ? "Devotee" : theirRole === "pujari" ? "Pujari" : "Admin"}</p>}
              </div>
              <button
                type="button"
                onClick={() => setCall({ stage: "active", role: "caller" })}
                aria-label={`Video call with ${theirName}`}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary/10"
              >
                <Video className="size-5" />
              </button>
            </div>
            {call?.stage === "incoming" && (
              <div className="flex flex-wrap items-center gap-3 border-b border-line bg-primary/5 px-4 py-3" role="alert">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-foreground">{call.fromName} is calling…</span>
                  <span className="text-xs text-muted-foreground">Video call</span>
                </span>
                <button
                  type="button"
                  onClick={() => setCall({ stage: "active", role: "callee", offer: call.offer })}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => { getRealtimeSocket()?.emit("call:reject", { room: conversationId }); setCall(null) }}
                  className="inline-flex min-h-11 items-center rounded-full bg-danger px-5 text-sm font-semibold text-on-status shadow-sm hover:bg-danger-hover"
                >
                  Decline
                </button>
              </div>
            )}

            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain bg-canvas/50 px-3 py-4 sm:px-5">
              {nextCursor && (
                <div className="flex justify-center">
                  <button type="button" onClick={() => void loadMessages(nextCursor)} disabled={loadingMore} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-xs font-medium text-primary shadow-sm disabled:opacity-50">
                    {loadingMore ? "Loading…" : "Load earlier messages"}
                  </button>
                </div>
              )}
              {loading && thread.length === 0 ? (
                <div className="grid h-full place-items-center text-sm text-muted-foreground">Loading messages…</div>
              ) : thread.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div className="px-4">
                    <Avatar name={theirName} image={theirImage} className="mx-auto size-20 text-2xl" />
                    <p className="mt-4 font-heading text-lg font-semibold text-foreground">Say hello to {theirName.split(" ")[0]}</p>
                    <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">Ask about ritual details, timings or requirements.</p>
                  </div>
                </div>
              ) : groups.map((g) => (
                <div key={g.key} className="space-y-1.5">
                  <div className="flex justify-center pb-1">
                    <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm ring-1 ring-line">{g.label}</span>
                  </div>
                  {g.items.map((m) => {
                    const mine = m.senderId === me
                    return (
                      <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                        <div className={cn(
                          "max-w-[82%] min-w-0 break-words rounded-2xl px-3.5 py-2 text-sm shadow-sm sm:max-w-[72%]",
                          mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border border-line bg-surface text-foreground"
                        )}>
                          {m.image && <img src={m.image} alt="attachment" className="mb-1.5 max-h-60 w-auto max-w-full rounded-xl" />}
                          {m.text && <p className="msg-text whitespace-pre-wrap leading-snug">{m.text}</p>}
                          {m.failed && mine && (
                            <button
                              type="button"
                              // Event handler only — runs on click, never during render.
                              // eslint-disable-next-line react-hooks/refs
                              onClick={() => void resend(m)}
                              className="mt-1 block rounded bg-danger/25 px-1.5 py-0.5 text-[11px] font-semibold text-[#FFE4DA] underline underline-offset-2"
                            >
                              Failed to send — tap to resend
                            </button>
                          )}
                          <div className={cn("mt-1 flex items-center justify-end gap-1 text-[10px] leading-none", mine ? "text-primary-foreground/80" : "text-muted-foreground")}>
                            <span>{new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                            {mine && (m.read
                              ? <CheckCheck className="size-3.5 text-primary-foreground" aria-label="Read" />
                              : <Check className="size-3.5 text-primary-foreground/70" aria-label="Sent" />)}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="border-t border-line bg-card px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:px-4 lg:pb-3">
              <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-1.5 shadow-sm transition-colors focus-within:border-primary/40">
                <label className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" title="Send image" aria-label="Send image">
                  <ImagePlus className="size-5" />
                  <input type="file" accept="image/*" className="hidden" onChange={onImage} />
                </label>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit() } }}
                  placeholder="Type a message…"
                  aria-label="Type a message"
                  className="h-10 min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => void submit()}
                  disabled={!text.trim()}
                  aria-label="Send message"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition-opacity disabled:opacity-40"
                >
                  <Send className="size-5 -translate-x-px translate-y-px" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center">
            <div className="max-w-sm">
              <span className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-primary/10 text-primary"><MessageSquare className="size-8" /></span>
              <p className="font-heading text-lg font-semibold text-foreground">Your messages</p>
              <p className="mt-1 text-sm text-muted-foreground">Select a conversation from the inbox, or start a new chat from a pujari profile or your bookings.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a href="/search" className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover">
                  Find a pujari
                </a>
                <a href={user?.role === "pujari" ? "/dashboard/pujari/bookings-earnings#booking-requests" : "/dashboard/my-puja-hub#bookings"} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground hover:bg-muted">
                  My bookings
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
      {call?.stage === "active" && hasThread && (
        <VideoCall
          conversationId={conversationId}
          peerName={theirName}
          myName={myName}
          role={call.role}
          offer={call.offer ?? null}
          onClose={() => setCall(null)}
        />
      )}
    </div>
  )
}
