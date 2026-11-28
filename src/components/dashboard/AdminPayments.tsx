"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, Loader2, CreditCard, Banknote, Zap, Shield, CheckCircle, Download, RefreshCcw, User } from "lucide-react"

export { AdminPayments as Payments }

export function AdminPayments() {
  const [payments, setPayments] = React.useState<Array<{
    id: string
    userName: string
    amount: number
    method: "upi" | "card" | "netbanking" | "wallet"
    status: "pending" | "success" | "failed" | "refunded"
    date: string
    transactionId: string
  }>>([
    { id: "1", userName: "Rahul Sharma", amount: 5200, method: "upi", status: "success", date: "2026-11-25", transactionId: "TXN123456789" },
    { id: "2", userName: "Priya Patel", amount: 15000, method: "card", status: "success", date: "2026-12-10", transactionId: "TXN987654321" },
    { id: "3", userName: "Amit Singh", amount: 5500, method: "netbanking", status: "pending", date: "2026-12-15", transactionId: "TXN555555555" },
    { id: "4", userName: "Sunita Sharma", amount: 3800, method: "wallet", status: "refunded", date: "2026-11-30", transactionId: "TXN111111111" },
    { id: "5", userName: "Karan Patel", amount: 5200, method: "upi", status: "failed", date: "2026-12-20", transactionId: "TXN222222222" },
  ])

  const totalRevenue = payments
    .filter(p => p.status === "success")
    .reduce((sum, p) => sum + p.amount, 0)

  const pendingCount = payments.filter(p => p.status === "pending").length
  const failedCount = payments.filter(p => p.status === "failed").length
  const refundedCount = payments.filter(p => p.status === "refunded").length

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold">Payments</h3>
          <Button variant="outline" size="sm" onClick={() => alert("Export successful")}>
            <Download className="size-4 mr-2" /> Export
          </Button>
          <Button variant="outline" size="sm" onClick={() => alert("Refreshed")}>
            <RefreshCcw className="size-4 ml-2" /> Refresh
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="glass p-4 rounded-xl">
            <div className="text-2xl font-bold text-success">₹{totalRevenue.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground">Total Revenue</p>
          </div>
          <div className="glass p-4 rounded-xl bg-danger/10">
            <div className="text-2xl font-bold text-warning">₹{pendingCount * 5000}</div>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
          <div className="glass p-4 rounded-xl bg-canvas">
            <div className="text-2xl font-bold text-muted-foreground">₹{refundedCount * 5000}</div>
            <p className="text-xs text-muted-foreground">Refunded</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table w-full rounded-xl border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="font-medium text-left text-sm text-muted-foreground">Customer</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Amount</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Method</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Status</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Date</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Transaction ID</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{payment.userName}</td>
                  <td className="font-medium">₹{payment.amount.toLocaleString("en-IN")}</td>
                  <td>
                    <span
                      className={cn("px-2 py-1 rounded text-xs font-medium", payment.method === "upi" ? "bg-primary/10 text-primary" : payment.method === "card" ? "bg-primary/10 text-primary" : payment.method === "netbanking" ? "bg-warning/10 text-warning" : "bg-success/10 text-success")}
                    >
                      {payment.method}
                    </span>
                  </td>
                  <td>
                    <span
                      className={cn("px-2 py-1 rounded text-xs font-medium", payment.status === "success" ? "bg-success/10 text-success" : payment.status === "pending" ? "bg-warning/10 text-warning" : payment.status === "failed" ? "bg-danger/10 text-danger" : payment.status === "refunded" ? "bg-canvas text-muted-foreground" : "bg-primary/10 text-primary")}
                    >
                      {payment.status}
                    </span>
                  </td>
                  <td className="text-sm text-muted-foreground">{payment.date}</td>
                  <td className="text-sm font-medium text-primary">{payment.transactionId}</td>
                  <td>
                    <div className="flex gap-2">
                      {payment.status === "pending" && (
                        <Button variant="ghost" size="sm" onClick={() => alert("Payment processed successfully")}>
                          <CheckCircle className="size-3" /> Success
                        </Button>
                      )}
                      {payment.status === "failed" && (
                        <Button variant="ghost" size="sm" onClick={() => alert("Refund initiated")}>
                          <Loader2 className="size-3" /> Refund
                        </Button>
                      )}
                      {payment.status === "success" && (
                        <Button variant="ghost" size="sm" onClick={() => alert("Refund processed")}>
                          <Loader2 className="size-3" /> Refund
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Payment Methods</h4>
          <div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors">
              <Button variant="ghost" size="icon" className="p-1.5">
                <Zap className="size-4 text-primary" /> Upi
              </Button>
              <span className="text-xs font-medium text-foreground">Upi</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors">
              <Button variant="ghost" size="icon" className="p-1.5">
                <CreditCard className="size-4 text-primary" /> Card
              </Button>
              <span className="text-xs font-medium text-foreground">Card</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-warning/10 hover:bg-warning/20 transition-colors">
              <Button variant="ghost" size="icon" className="p-1.5">
                <Banknote className="size-4 text-warning" /> Netbanking
              </Button>
              <span className="text-xs font-medium text-foreground">Netbanking</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-success/10 hover:bg-success/20 transition-colors">
              <Button variant="ghost" size="icon" className="p-1.5">
                <User className="size-4 text-success" /> Wallet
              </Button>
              <span className="text-xs font-medium text-foreground">Wallet</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}