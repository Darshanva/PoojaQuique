"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { CheckCircle, Download, RefreshCcw, Search } from "lucide-react"
import { toast } from "@/lib/toast-store"

export { AdminPayments as Payments }

type PaymentStatus = "pending" | "success" | "failed" | "refunded"
type Payment = {
  id: string
  userName: string
  amount: number
  method: "upi" | "card" | "netbanking" | "wallet"
  status: PaymentStatus
  date: string
  transactionId: string
}

export function AdminPayments() {
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [query, setQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<PaymentStatus | "all">("all")
  const [showSearch, setShowSearch] = React.useState(false)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [limit, setLimit] = React.useState(50)
  const [hasMore, setHasMore] = React.useState(false)

  const persist = (next: Payment[]) => { setPayments(next) }
  const reload = React.useCallback(async (lim = limit) => {
    const res = await fetch(`/api/admin/payments?limit=${lim}`, { credentials: "include", cache: "no-store" }).catch(() => null)
    if (!res || !res.ok) return [] as Payment[]
    const data = await res.json().catch(() => null) as { payments?: Payment[] } | null
    const rows = data?.payments || []
    setPayments(rows)
    return rows
  }, [])
  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])

  const filtered = React.useMemo(() => payments.filter((p) => {
    const q = query.toLowerCase()
    const matchesQuery = !q || p.userName.toLowerCase().includes(q) || p.transactionId.toLowerCase().includes(q)
    const matchesStatus = statusFilter === "all" || p.status === statusFilter
    return matchesQuery && matchesStatus
  }), [payments, query, statusFilter])

  const totalRevenue = payments.filter(p => p.status === "success").reduce((sum, p) => sum + p.amount, 0)
  const pendingCount = payments.filter(p => p.status === "pending").length
  const refundedCount = payments.filter(p => p.status === "refunded").length

  const exportCsv = () => {
    if (payments.length === 0) { toast.info("No payments to export."); return }
    const header = "Customer,Amount,Method,Status,Date,Transaction ID"
    const rows = payments.map(p => `${p.userName},${p.amount},${p.method},${p.status},${p.date},${p.transactionId}`)
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "pujaquick-payments.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${payments.length} payments to CSV.`)
  }

  const refresh = async () => {
    setQuery("")
    setStatusFilter("all")
    const fresh = await reload()
    toast.success("Refreshed " + fresh.length + " payments.")
  }

  const updateStatus = async (id: string, status: PaymentStatus, label: string) => {
    setBusy(id)
    const apiStatus = status === "success" ? "PAID" : status.toUpperCase()
    const res = await fetch("/api/admin/payments", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id, status: apiStatus }) }).catch(() => null)
    setBusy(null)
    if (!res || !res.ok) { toast.error("Could not update payment."); return }
    persist(payments.map(p => p.id === id ? { ...p, status } : p))
    toast.success(label)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h3 className="font-heading text-xl font-bold">Payments</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSearch((v) => !v)}><Search className="size-4 mr-2" />Search</Button>
            <Button variant="outline" size="sm" onClick={refresh}><RefreshCcw className="size-4 mr-2" />Refresh</Button>
            <Button variant="outline" size="sm" onClick={exportCsv}><Download className="size-4 mr-2" />Export CSV</Button>
          </div>
        </div>

        {showSearch && (
          <div className="mb-5 flex flex-wrap gap-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer or transaction ID"
              className="h-10 flex-1 min-w-[220px] px-3 rounded-xl border border-line bg-surface text-sm"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | "all")} className="h-10 px-3 rounded-xl border border-line bg-surface text-sm">
              <option value="all">All statuses</option>
              <option value="success">Success</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="glass p-4 rounded-xl"><div className="text-2xl font-bold text-success">₹{totalRevenue.toLocaleString("en-IN")}</div><p className="text-xs text-muted-foreground">Total Revenue</p></div>
          <div className="glass p-4 rounded-xl bg-danger/10"><div className="text-2xl font-bold text-warning">₹{payments.filter(p => p.status === "pending").reduce((s, p) => s + p.amount, 0).toLocaleString("en-IN")}</div><p className="text-xs text-muted-foreground">Pending</p></div>
          <div className="glass p-4 rounded-xl bg-canvas"><div className="text-2xl font-bold text-muted-foreground">₹{payments.filter(p => p.status === "refunded").reduce((s, p) => s + p.amount, 0).toLocaleString("en-IN")}</div><p className="text-xs text-muted-foreground">Refunded</p></div>
        </div>

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full rounded-xl border border-border">
            <thead><tr className="border-b border-border">
              {["Customer", "Amount", "Method", "Status", "Date", "Transaction ID", "Actions"].map(h => <th key={h} className="font-medium text-left text-sm text-muted-foreground">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((payment) => (
                <tr key={payment.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{payment.userName}</td>
                  <td className="font-medium">₹{payment.amount.toLocaleString("en-IN")}</td>
                  <td><span className="px-2 py-1 rounded text-xs font-medium bg-primary/10 text-primary">{payment.method}</span></td>
                  <td><span className={cn("px-2 py-1 rounded text-xs font-medium",
                    payment.status === "success" ? "bg-success/10 text-success" : payment.status === "pending" ? "bg-warning/10 text-warning" : payment.status === "failed" ? "bg-danger/10 text-danger" : "bg-canvas text-muted-foreground")}>{payment.status}</span></td>
                  <td className="text-sm text-muted-foreground">{payment.date}</td>
                  <td className="break-all text-sm font-medium text-primary">{payment.transactionId}</td>
                  <td>
                    <div className="flex gap-2 flex-wrap">
                      {payment.status === "pending" && <Button variant="ghost" size="sm" disabled={busy === payment.id} onClick={() => updateStatus(payment.id, "success", `Payment ${payment.transactionId} marked as successful.`)}><CheckCircle className="size-3 mr-1" />Mark Success</Button>}
                      {payment.status === "failed" && <Button variant="ghost" size="sm" disabled={busy === payment.id} onClick={() => updateStatus(payment.id, "refunded", `Refund initiated for ${payment.transactionId}.`)}>Initiate Refund</Button>}
                      {payment.status === "success" && <Button variant="ghost" size="sm" disabled={busy === payment.id} onClick={() => updateStatus(payment.id, "refunded", `Refund processed for ${payment.transactionId}.`)}>Refund</Button>}
                      {payment.status === "refunded" && <span className="text-xs text-muted-foreground">Refunded</span>}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No payments match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
        {hasMore && <div className="pt-4 flex justify-center"><Button variant="outline" size="sm" onClick={() => { const n = limit + 50; setLimit(n); void reload(n) }}>Load more</Button></div>}
      </div>
    </motion.div>
  )
}
