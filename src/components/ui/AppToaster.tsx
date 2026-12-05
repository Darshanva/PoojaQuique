"use client"

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react"
import { useToastStore } from "@/lib/toast-store"
import { cn } from "@/lib/utils"

const styles = {
  success: { border: "border-success/30", bg: "bg-success/10", text: "text-success", Icon: CheckCircle2 },
  error: { border: "border-danger/30", bg: "bg-danger/10", text: "text-danger", Icon: AlertCircle },
  info: { border: "border-primary/30", bg: "bg-primary/10", text: "text-primary", Icon: Info },
}

export function AppToaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    <div className="fixed bottom-4 right-4 z-[200] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const s = styles[t.kind]
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-soft",
              s.border
            )}
            role="status"
          >
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", s.bg, s.text)}>
              <s.Icon className="size-4" />
            </span>
            <p className="flex-1 text-sm font-medium text-foreground">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="rounded-md p-1 text-muted-foreground hover:text-foreground" aria-label="Dismiss">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
