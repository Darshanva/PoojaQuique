/* eslint-disable @next/next/no-img-element */
"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Send, MessageSquare, ImagePlus, CheckCheck, ArrowLeft } from "lucide-react"
import { toast } from "@/lib/toast-store"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth/AuthProvider"
import { useChatStore, type ChatMessage } from "@/lib/chat-store"
import { getRealtimeSocket } from "@/lib/realtime"
import { cn } from "@/lib/utils"

type InboxItem = { id: string; otherUserId: string; otherName: string; lastText: string; lastAt: string; unread: number }
export function Chat() {
  const params = useSearchParams()
  const { user } = useAuth()
  const me = user?.id || "guest"
  const myName = user?.name || "You"
  const [activeWith, setActiveWith] = React.useState(params.get("with") || "pujari-1")
  const [activeName, setActiveName] = React.useState(params.get("name") || "Pandit Rajesh Sharma")
  const [inbox, setInbox] = React.useState<InboxItem[]>([])
  // Mobile/tablet: single-pane (inbox OR thread). Desktop (lg+) always shows both.
  const [mobileThread, setMobileThread] = React.useState(() => Boolean(params.get("with")))
  const defaultWith = activeWith
  const defaultName = activeName
  const conversationId = [me, defaultWith].sort().join("__")

  const { conversations, ensureConversation, send, markRead, getMessages } = useChatStore()

  React.useEffect(() => {
    if (!user || me === "guest") return
    let cancelled = false
    fetch("/api/chat/conversations?limit=50", { credentials: "include", cache: "no-store" })
      .then(r => r.json()).then((d: { success?: boolean; conversations?: InboxItem[] }) => { if (!cancelled && d?.success && Array.isArray(d.conversations)) setInbox(d.conversations) })
      .catch(() => null)
    return () => { cancelled = true }
  }, [user, me, conversationId])
  const [text, setText] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const endRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    ensureConversation(conversationId, me, defaultWith, myName, defaultName)
    markRead(conversationId, me)
  }, [conversationId, me, defaultWith, myName, defaultName, ensureConversation, markRead])

  const [nextCursor, setNextCursor] = React.useState<string | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)
  const loadMessages = React.useCallback(async (before?: string) => {
    if (!user || me === "guest") return
    if (before) setLoadingMore(true); else setLoading(true)
    try {
      const qs = new URLSearchParams({ conversationId, limit: "50", ...(before ? { before } : {}) })
      const r = await fetch(`/api/chat?${qs.toString()}`, { credentials: "include", cache: "no-store" })
      const d = await r.json() as { success?: boolean; messages?: ChatMessage[]; nextCursor?: string | null }
      if (!d?.success || !Array.isArray(d.messages)) return
      useChatStore.setState((s) => {
        const existing = new Set(s.messages.map((m) => m.id))
        const merged = [...s.messages]
        for (const m of d.messages!) if (!existing.has(m.id)) merged.push(m)
        return { messages: merged }
      })
      setNextCursor(d.nextCursor || null)
    } catch { /* ignore */ }
    finally { setLoading(false); setLoadingMore(false) }
  }, [conversationId, me, user])

  React.useEffect(() => { queueMicrotask(() => { void loadMessages() }) }, [loadMessages])

  const threadLen = getMessages(conversationId).length
  React.useEffect(() => {
    if (!user || me === "guest") return
    void fetch("/api/chat", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ conversationId }) }).catch(() => null)
  }, [conversationId, me, user, threadLen])

  const thread = getMessages(conversationId)
  const conversation = conversations.find((c) => c.id === conversationId)
  const theirName = conversation?.titles[me] || defaultName

  React.useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [thread.length])

  const submit = async () => {
    const value = text.trim()
    if (!value) return
    setText("")
    send(conversationId, me, myName, value)
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ conversationId, recipientId: defaultWith, text: value }) })
      const data = await res.json().catch(() => null) as { success?: boolean; message?: ChatMessage; conversationId?: string } | null
      if (data?.success && data.message) {
        useChatStore.setState((s) => {
          const msgs = [...s.messages]
          const idx = [...msgs].reverse().findIndex((m) => m.conversationId === conversationId && m.senderId === me && m.text === value && m.id.startsWith("m_"))
          if (idx >= 0) msgs[msgs.length - 1 - idx] = data.message!
          else if (!msgs.some((m) => m.id === data.message!.id)) msgs.push(data.message!)
          return { messages: msgs }
        })
        const socket = getRealtimeSocket()
        socket?.emit("join", data.conversationId || conversationId)
      }
    } catch { /* socket/local already delivered */ }
  }

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 4 * 1024 * 1024) { toast.error("Image must be 4MB or smaller."); return }
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("folder", "chat")
      const up = await fetch("/api/uploads", { method: "POST", body: fd, credentials: "include" })
      const ud = await up.json().catch(() => null) as { success?: boolean; url?: string } | null
      const image = ud?.success && ud.url ? ud.url : ""
      if (!image) {
        const reader = new FileReader(); reader.onload = () => send(conversationId, me, myName, "", String(reader.result || "")); reader.readAsDataURL(file); return
      }
      send(conversationId, me, myName, "", image)
      await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ conversationId, recipientId: defaultWith, text: "", imageUrl: image }) }).catch(() => null)
    } catch { /* ignore */ }
  }

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-5xl gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className={cn("rounded-2xl border border-line bg-card shadow-soft overflow-hidden h-fit", mobileThread && "hidden lg:block")}>
        <div className="px-4 py-3 border-b border-line"><p className="font-semibold text-sm">Inbox</p></div>
        <div className="max-h-[calc(100dvh-14rem)] overflow-y-auto overscroll-contain lg:max-h-[65vh]">
          {inbox.length === 0 ? <p className="p-4 text-sm text-muted-foreground">No conversations yet.</p> : inbox.map((c) => (
            <button key={c.id} type="button" onClick={() => { setActiveWith(c.otherUserId); setActiveName(c.otherName); setMobileThread(true) }} className={cn("flex min-h-11 w-full flex-col justify-center text-left px-4 py-3 border-b border-line last:border-0 hover:bg-muted/40", c.otherUserId===activeWith && "bg-primary/5") }>
              <div className="flex items-center justify-between gap-2"><p className="text-sm font-medium truncate">{c.otherName}</p>{c.unread>0 && <span className="min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground text-[10px] grid place-items-center">{c.unread}</span>}</div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{c.lastText || "No messages yet"}</p>
            </button>
          ))}
        </div>
      </div>
      <div className={cn("min-w-0", !mobileThread && "hidden lg:block")}>
        <div className="mb-4 hidden lg:block">
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Messages</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Chat with your pujari - messages, images and read receipts.</p>
        </div>
        <div className="rounded-2xl border border-line bg-card shadow-soft overflow-hidden flex flex-col h-[calc(100dvh-13rem)] min-h-[380px] max-h-[680px] lg:h-[65vh]">
          <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-3 sm:py-4 border-b border-line">
            <button type="button" onClick={() => setMobileThread(false)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-muted lg:hidden" aria-label="Back to inbox"><ArrowLeft className="size-5" /></button>
            <span className="w-10 h-10 shrink-0 rounded-full bg-primary/10 text-primary grid place-items-center"><MessageSquare className="size-5" /></span>
            <div className="min-w-0"><p className="font-semibold text-sm text-foreground truncate">{theirName}</p><p className="text-[11px] text-success">● Online</p></div>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-3 bg-canvas/40">
            {nextCursor && <div className="flex justify-center"><button type="button" onClick={() => void loadMessages(nextCursor)} disabled={loadingMore} className="text-xs text-primary hover:underline disabled:opacity-50">{loadingMore ? "Loading…" : "Load earlier messages"}</button></div>}
            {loading && thread.length === 0 ? (
              <div className="h-full grid place-items-center text-sm text-muted-foreground">Loading messages…</div>
            ) : thread.length === 0 ? (
              <div className="h-full grid place-items-center text-center"><div><MessageSquare className="size-8 mx-auto mb-3 text-muted-foreground" /><p className="font-semibold text-foreground">Start the conversation</p><p className="text-sm text-muted-foreground mt-1">Ask about ritual details, timings or requirements.</p></div></div>
            ) : thread.map((m) => {
              const mine = m.senderId === me
              return (
                <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[85%] break-words rounded-2xl px-3.5 sm:px-4 py-2.5 text-sm shadow-sm sm:max-w-[78%]", mine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-surface border border-line text-foreground rounded-bl-sm")}>
                    {m.image && <img src={m.image} alt="attachment" className="mb-2 max-h-56 w-auto max-w-full rounded-lg" />}
                    {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
                    <div className={cn("flex items-center gap-1 mt-1 text-[10px]", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>
                      <span>{new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                      {mine && <CheckCheck className={cn("size-3", m.read && "text-success")} />}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={endRef} />
          </div>
          <div className="p-3 sm:p-4 border-t border-line flex items-center gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]">
            <label className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted" title="Send image"><ImagePlus className="size-5" /><input type="file" accept="image/*" className="hidden" onChange={onImage} /></label>
            <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit() } }} placeholder="Type a message..." aria-label="Type a message" className="flex-1 min-w-0 h-11 px-3.5 sm:px-4 rounded-xl border border-line bg-surface text-base focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <Button onClick={() => void submit()} disabled={!text.trim()} className="h-11 shrink-0 px-3.5 sm:px-4 gap-2" aria-label="Send message"><Send className="size-4" /><span className="hidden sm:inline">Send</span></Button>
          </div>
        </div>
      </div>
    </div>
  )
}
