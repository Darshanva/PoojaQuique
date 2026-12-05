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

const SEED: Payment[] = [
  { id: "1", userName: "Rahul Sharma", amount: 5200, method: "upi", status: "success", date: "2026-11-25", transactionId: "TXN123456789" },
  { id: "2", userName: "Priya Patel", amount: 15000, method: "card", status: "success", date: "2026-12-10", transactionId: "TXN987654321" },
  { id: "3", userName: "Amit Singh", amount: 5500, method: "netbanking", status: "pending", date: "2026-12-15", transactionId: "TXN555555555" },
  { id: "4", userName: "Sunita Sharma", amount: 3800, method: "wallet", status: "refunded", date: "2026-11-30", transactionId: "TXN111111111" },
  { id: "5", userName: "Karan Patel", amount: 5200, method: "upi", status: "failed", date: "2026-12-20", transactionId: "TXN222222222" },
]

const STORAGE_KEY = "pujaquick_admin_payments"

function load(): Payment[] {
  if (typeof window === "undefined") return SEED
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return SEED
}

export function AdminPayments() {
  const [payments, setPayments] = React.useState<Payment[]>(() => load())
  const [query, setQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<PaymentStatus | "all">("all")
  const [showSearch, setShowSearch] = React.useState(false)
  const [busy, setBusy] = React.useState<string | null>(null)

  const persist = (next: Payment[]) => {
    setPayments(next)
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
  }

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

  const refresh = () => {
    setQuery("")
    setStatusFilter("all")
    const fresh = load()
    setPayments(fresh)
    toast.success(`Refreshed ${fresh.length} payments.`)
  }

  const updateStatus = (id: string, status: PaymentStatus, label: string) => {
    setBusy(id)
    window.setTimeout(() => {
      persist(payments.map(p => p.id === id ? { ...p, status } : p))
      setBusy(null)
      toast.success(label)
    }, 400)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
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
          <div className="glass p-4 rounded-xl bg-danger/10"><div className="text-2xl font-bold text-warning">₹{(pendingCount * 5000).toLocaleString("en-IN")}</div><p className="text-xs text-muted-foreground">Pending</p></div>
          <div className="glass p-4 rounded-xl bg-canvas"><div className="text-2xl font-bold text-muted-foreground">₹{(refundedCount * 5000).toLocaleString("en-IN")}</div><p className="text-xs text-muted-foreground">Refunded</p></div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table w-full rounded-xl border border-border">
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
                  <td className="text-sm font-medium text-primary">{payment.transactionId}</td>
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
      </div>
    </motion.div>
  )
}
