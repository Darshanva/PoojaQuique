"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ScrollText } from "lucide-react"

type AuditEntry = {
  id: string
  actorId: string | null
  actorRole: string | null
  action: string
  entity: string
  entityId: string | null
  meta: unknown
  createdAt: string
}

const ENTITIES = ["", "Booking", "Payment", "Pujari", "User", "Service"]

export function AdminAuditLog() {
  const [logs, setLogs] = React.useState<AuditEntry[]>([])
  const [loading, setLoading] = React.useState(true)
  const [entity, setEntity] = React.useState("")
  const [limit, setLimit] = React.useState(100)
  const [hasMore, setHasMore] = React.useState(false)

  const reload = React.useCallback(async (lim = 100, ent = entity) => {
    setLoading(true)
    try {
      const qs = new URLSearchParams({ limit: String(lim), ...(ent ? { entity: ent } : {}) })
      const res = await fetch(`/api/admin/audit?${qs.toString()}`, { credentials: "include", cache: "no-store" })
      const data = (await res.json().catch(() => null)) as { success?: boolean; logs?: AuditEntry[] } | null
      const rows = data?.success && Array.isArray(data.logs) ? data.logs : []
      setLogs(rows)
      setHasMore(rows.length >= lim)
    } catch {
      setLogs([])
    } finally {
      setLoading(false)
    }
  }, [entity])

  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight sm:text-[26px]">
            <ScrollText className="size-6 shrink-0 text-primary" /> Audit Log
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Sensitive admin and booking actions, newest first.</p>
        </div>
        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm">
          <span className="text-muted-foreground">Entity</span>
          <select
            aria-label="Filter by entity"
            value={entity}
            onChange={(e) => { setEntity(e.target.value); setLimit(100) }}
            className="bg-transparent font-medium outline-none"
          >
            {ENTITIES.map((ent) => (
              <option key={ent || "all"} value={ent}>{ent || "All"}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6">
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable audit log table">
          <table className="data-table w-full rounded-xl border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left">Time</th>
                <th className="text-left">Actor</th>
                <th className="text-left">Action</th>
                <th className="text-left">Entity</th>
                <th className="text-left">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading && logs.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">Loading audit log…</td></tr>
              )}
              {!loading && logs.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No audit events yet.</td></tr>
              )}
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-border align-top">
                  <td className="whitespace-nowrap text-sm text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="text-sm">
                    <span className="font-medium">{log.actorRole || "system"}</span>
                    {log.actorId && <span className="block break-all text-[11px] text-muted-foreground">{log.actorId}</span>}
                  </td>
                  <td className="break-all text-sm font-medium">{log.action}</td>
                  <td className="text-sm">
                    {log.entity}
                    {log.entityId && <span className="block break-all text-[11px] text-muted-foreground">{log.entityId}</span>}
                  </td>
                  <td className="break-all text-xs text-muted-foreground">
                    {log.meta == null ? "—" : typeof log.meta === "string" ? log.meta : JSON.stringify(log.meta)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasMore && (
          <div className="flex justify-center pt-4">
            <Button variant="outline" size="sm" onClick={() => { const n = limit + 100; setLimit(n); void reload(n) }}>
              Load more
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
