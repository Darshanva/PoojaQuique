import { create } from "zustand"

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed"
export type TicketPriority = "low" | "medium" | "high"
export interface Ticket { id: string; subject: string; category: string; message: string; status: TicketStatus; priority: TicketPriority; createdAt: string; updatedAt: string }

interface SupportState {
  tickets: Ticket[]
  hydrated: boolean
  hydrate: () => Promise<void>
  createTicket: (input: { subject: string; category: string; message: string; priority: TicketPriority }) => Ticket
  updateStatus: (id: string, status: TicketStatus) => void
}

const STATUS_MAP: Record<TicketStatus, string> = {
  open: "OPEN",
  in_progress: "IN_PROGRESS",
  resolved: "RESOLVED",
  closed: "CLOSED",
}

export const useSupportStore = create<SupportState>()((set) => ({
  tickets: [],
  hydrated: false,
  hydrate: async () => {
    try {
      const res = await fetch('/api/support-tickets', { credentials: 'include', cache: 'no-store' })
      const data = await res.json() as { tickets?: Array<Record<string, unknown>> }
      const tickets = (data.tickets || []).map((t) => ({ id: String(t.id), subject: String(t.subject), category: String(t.category), message: String(t.message), status: String(t.status).toLowerCase() as TicketStatus, priority: String(t.priority).toLowerCase() as TicketPriority, createdAt: String(t.createdAt), updatedAt: String(t.updatedAt) }))
      set({ tickets, hydrated: true })
    } catch { set({ hydrated: true }) }
  },
  createTicket: (input) => {
    const t: Ticket = { ...input, id: `t_${Date.now()}`, status: "open", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    set((s) => ({ tickets: [t, ...s.tickets] }))
    void fetch('/api/support-tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ ...input, priority: input.priority.toUpperCase() }) }).catch(() => null)
    return t
  },
  updateStatus: (id, status) => {
    set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t)) }))
    // Persist via the API (status values are mapped to the DB enum).
    void fetch('/api/support-tickets', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ id, status: STATUS_MAP[status] }) }).catch(() => null)
  },
}))
