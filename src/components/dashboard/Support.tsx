"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSupportStore, type TicketPriority, type TicketStatus } from "@/lib/support-store"
import { toast } from "@/lib/toast-store"
import { LifeBuoy, Plus, MessageSquare } from "lucide-react"

const STATUS: Record<TicketStatus, string> = { open: "bg-warning/10 text-warning", in_progress: "bg-primary/10 text-primary", resolved: "bg-success/10 text-success", closed: "bg-muted text-muted-foreground" }

export function SupportPanel({ embedded = false }: { embedded?: boolean } = {}) {
  const { tickets, createTicket, updateStatus } = useSupportStore()
  const [open, setOpen] = React.useState(false)
  const [subject, setSubject] = React.useState("")
  const [category, setCategory] = React.useState("Booking")
  const [priority, setPriority] = React.useState<TicketPriority>("medium")
  const [message, setMessage] = React.useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !message.trim()) { toast.error("Subject and message are required."); return }
    createTicket({ subject: subject.trim(), category, message: message.trim(), priority })
    setSubject(""); setMessage(""); setOpen(false)
    toast.success("Ticket created. Our support team will respond soon.")
  }

  return (
    <div className={embedded ? "space-y-4" : "max-w-4xl space-y-6"}>
      <div className="flex items-center justify-end gap-4">
        {!embedded && <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight flex items-center gap-2"><LifeBuoy className="size-6 text-primary" />Support</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Raise a ticket for bookings, payments, refunds, or account help.</p>
        </div>}
        <Button onClick={() => setOpen((v) => !v)} className="gap-2"><Plus className="size-4" />{open ? "Close" : "New ticket"}</Button>
      </div>

      {open && (
        <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-soft">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block"><span className="text-sm font-medium">Subject</span><Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What do you need help with?" className="mt-1.5" /></label>
            <label className="block"><span className="text-sm font-medium">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm">
                {["Booking","Payment","Refund","Pujari","Account","Other"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <label className="block"><span className="text-sm font-medium">Priority</span>
            <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} className="mt-1.5 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="block"><span className="text-sm font-medium">Message</span>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="Describe the issue..." className="mt-1.5 w-full px-3 py-2 rounded-xl border border-line bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </label>
          <div className="flex gap-2"><Button type="submit">Submit ticket</Button><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button></div>
        </form>
      )}

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground"><MessageSquare className="size-10 mx-auto mb-3 opacity-40" /><p>No support tickets yet.</p></div>
        ) : tickets.map((t) => (
          <div key={t.id} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-foreground">{t.subject}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.category} ? {t.priority} priority ? {new Date(t.createdAt).toLocaleString("en-IN")}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS[t.status]}`}>{t.status.replace("_", " ")}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-3 whitespace-pre-wrap">{t.message}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {t.status !== "closed" && <Button size="sm" variant="outline" onClick={() => { updateStatus(t.id, "closed"); toast.info("Ticket closed.") }}>Close ticket</Button>}
              {t.status === "open" && <Button size="sm" variant="ghost" onClick={() => { updateStatus(t.id, "in_progress"); toast.info("Marked in progress.") }}>Mark in progress</Button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
