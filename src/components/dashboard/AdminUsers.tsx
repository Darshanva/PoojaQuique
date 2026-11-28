"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Users, Shield, Mail, Phone, Loader2, Search, Trash, Edit, CheckCircle, AlertCircle } from "lucide-react"

export { AdminUsers as Users }
export function AdminUsers() {
  const [users, setUsers] = React.useState<Array<{
    id: string
    name: string
    email: string
    role: "customer" | "pujari" | "admin"
    status: "active" | "suspended" | "pending"
    joinDate: string
    bookings: number
  }>>([
    { id: "1", name: "Admin User", email: "admin@pujaquick.com", role: "admin", status: "active", joinDate: "2026-01-15", bookings: 12 },
    { id: "2", name: "Super User", email: "super@pujaquick.com", role: "admin", status: "active", joinDate: "2026-02-20", bookings: 8 },
    { id: "3", name: "Rahul Sharma", email: "rahul@email.com", role: "customer", status: "active", joinDate: "2026-03-10", bookings: 3 },
    { id: "4", name: "Priya Patel", email: "priya@email.com", role: "customer", status: "active", joinDate: "2026-04-05", bookings: 5 },
    { id: "5", name: "Vikram Singh", email: "vikram@email.com", role: "customer", status: "suspended", joinDate: "2026-05-12", bookings: 1 },
    { id: "6", name: "New User", email: "new@pujaquick.com", role: "customer", status: "pending", joinDate: "2026-11-20", bookings: 0 },
  ])

  const [isLoading, setIsLoading] = React.useState(false)

  const toggleStatus = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u)
    )
  }

  const deleteUser = (id: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      setUsers(prev => prev.filter(u => u.id !== id))
      alert("User deleted successfully")
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold">Users</h3>
          <Button variant="outline" size="sm">
            <Search className="size-4 mr-2" /> Search
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => alert("Add user form opened")}
          >
            <Edit className="size-4 mr-2" /> Add User
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table w-full rounded-xl border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="font-medium text-left text-sm text-muted-foreground">Name</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Email</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Role</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Status</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Join Date</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Bookings</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{user.name}</td>
                  <td className="text-sm text-muted-foreground">{user.email}</td>
                  <td>
                    <span
                      className={cn(
                        "px-2 py-1 rounded text-xs font-medium",
                        user.role === "admin" ? "bg-primary/10 text-primary" : user.role === "pujari" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                      )}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={cn(
                        "px-2 py-1 rounded text-xs font-medium",
                        user.status === "active" ? "bg-success/10 text-success" : user.status === "suspended" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning"
                      )}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="text-sm text-muted-foreground">{user.joinDate}</td>
                  <td className="text-sm font-medium">{user.bookings}</td>
                  <td>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleStatus(user.id)}
                        className={cn(
                          user.status === "active" ? "text-danger" : "text-success"
                        )}
                        >
                        {user.status === "active" ? <CheckCircle className="size-3" /> : <AlertCircle className="size-3" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteUser(user.id)}
                      >
                        <Trash className="size-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">
            <Shield className="size-6 mb-3 opacity-50" />
            <p>No users found</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}