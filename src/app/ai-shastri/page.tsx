"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BackButton } from "@/components/ui/BackButton"

type Msg = { role: "user" | "assistant"; text: string }

export default function AiShastriPage() {
  const [messages, setMessages] = React.useState<Msg[]>([{ role: "assistant", text: "Namaste. I am AI Shastri. Ask me about puja recommendations, muhurtham, or booking help." }])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  const send = async () => {
    const text = input.trim()
    if (!text) return
    setInput("")
    setMessages((m) => [...m, { role: "user", text }])
    setLoading(true)
    try {
      const res = await fetch("/api/ai/shastri", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) })
      const data = await res.json() as { text?: string; error?: string }
      setMessages((m) => [...m, { role: "assistant", text: data.text || data.error || "I could not answer right now." }])
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "I could not answer right now." }])
    } finally { setLoading(false) }
  }

  return (
    <main className="pq-temple-canvas relative min-h-dvh px-4 pt-16 pb-8">
      <BackButton label="Back" className="absolute top-4 left-4 z-40" />
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-soft">
        <h1 className="font-heading text-2xl font-bold">AI Shastri</h1>
        <p className="text-sm text-muted-foreground mt-1">Ask for puja recommendations, muhurtham guidance, or booking help.</p>
        <div className="mt-6 space-y-3 min-h-[320px]">
          {messages.map((m, i) => (
            <div key={i} className={`rounded-xl px-4 py-3 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground ml-10" : "bg-muted text-foreground mr-10"}`}>{m.text}</div>
          ))}
          {loading && <div className="rounded-xl px-4 py-3 text-sm bg-muted text-muted-foreground mr-10">Thinking...</div>}
        </div>
        <div className="mt-4 flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask AI Shastri..." onKeyDown={(e) => { if (e.key === "Enter") void send() }} />
          <Button onClick={() => void send()} disabled={loading}>Send</Button>
        </div>
      </div>
    </main>
  )
}
