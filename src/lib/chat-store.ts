import { create } from "zustand"
import { getRealtimeSocket } from "@/lib/realtime"

export interface ChatMessage { id: string; conversationId: string; senderId: string; senderName: string; text: string; image?: string; createdAt: string; read: boolean; failed?: boolean }
export interface Conversation { id: string; participants: string[]; titles: Record<string, string>; updatedAt: string; unread: Record<string, number> }

interface ChatState {
  conversations: Conversation[]
  messages: ChatMessage[]
  ensureConversation: (id: string, me: string, them: string, myName: string, theirName: string) => void
  send: (conversationId: string, me: string, myName: string, text: string, image?: string) => string | null
  markRead: (conversationId: string, me: string) => void
  getMessages: (conversationId: string) => ChatMessage[]
  getUnread: (conversationId: string, me: string) => number
}

export const useChatStore = create<ChatState>()((set, get) => ({
  conversations: [],
  messages: [],
  ensureConversation: (id, me, them, myName, theirName) => {
    set((s) => {
      if (s.conversations.some((c) => c.id === id)) return s
      return { conversations: [{ id, participants: [me, them], titles: { [me]: theirName, [them]: myName }, updatedAt: new Date().toISOString(), unread: { [me]: 0, [them]: 0 } }, ...s.conversations] }
    })
    const socket = getRealtimeSocket()
    socket?.emit("join", id)
  },
  send: (conversationId, me, myName, text, image) => {
    if (!text.trim() && !image) return null
    const msg: ChatMessage = { id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, conversationId, senderId: me, senderName: myName, text: text.trim(), image, createdAt: new Date().toISOString(), read: false }
    set((s) => ({ messages: [...s.messages, msg], conversations: s.conversations.map((c) => c.id === conversationId ? { ...c, updatedAt: msg.createdAt } : c) }))
    // NOTE: optimistic copy is NOT broadcast. Chat.tsx emits the persisted
    // message (with DB id) after POST succeeds, so receivers never see
    // duplicate optimistic+persisted pairs.
    return msg.id
  },
  markRead: (conversationId, me) => {
    set((s) => ({ messages: s.messages.map((m) => m.conversationId === conversationId && m.senderId !== me ? { ...m, read: true } : m), conversations: s.conversations.map((c) => c.id === conversationId ? { ...c, unread: { ...c.unread, [me]: 0 } } : c) }))
  },
  getMessages: (conversationId) => get().messages.filter((m) => m.conversationId === conversationId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  getUnread: (conversationId, me) => get().messages.filter((m) => m.conversationId === conversationId && m.senderId !== me && !m.read).length,
}))


let chat_socket_bound = false
if (typeof window !== "undefined" && !chat_socket_bound) {
  chat_socket_bound = true
  const socket = getRealtimeSocket()
  socket?.on("chat:message", (payload: unknown) => {
    const msg = payload as ChatMessage | null
    if (!msg || !msg.id || !msg.conversationId) return
    useChatStore.setState((s) => {
      if (s.messages.some((m) => m.id === msg.id)) return s
      return { messages: [...s.messages, msg], conversations: s.conversations.map((c) => c.id === msg.conversationId ? { ...c, updatedAt: msg.createdAt } : c) }
    })
  })
}
