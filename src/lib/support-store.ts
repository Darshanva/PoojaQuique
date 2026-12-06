import { create } from "zustand"
import { persist } from "zustand/middleware"

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed"
export type TicketPriority = "low" | "medium" | "high"
export interface Ticket {
  id: string
  subject: string
  category: string
  message: string
  status: TicketStatus
  priority: TicketPriority
  createdAt: string
  updatedAt: string
}

interface SupportState {
  tickets: Ticket[]
  createTicket: (input: { subject: string; category: string; message: string; priority: TicketPriority }) => Ticket
  updateStatus: (id: string, status: TicketStatus) => void
}

const seed: Ticket[] = [
  { id: "t_seed_1", subject: "Reschedule help", category: "Booking", message: "I need help rescheduling my Griha Pravesh booking.", status: "resolved", priority: "medium", createdAt: new Date(Date.now()-86400000*2).toISOString(), updatedAt: new Date(Date.now()-86400000).toISOString() },
]

export const useSupportStore = create<SupportState>()(
  persist(
    (set) => ({
      tickets: seed,
      createTicket: (input) => {
        const t: Ticket = { ...input, id: "t_" + Date.now(), status: "open", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        set((s) => ({ tickets: [t, ...s.tickets] }))
        return t
      },
      updateStatus: (id, status) => set((s) => ({ tickets: s.tickets.map((t) => t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t) })),
    }),
    { name: "pujaquick-support" }
  )
)
