"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Search, Trash, Edit, CheckCircle, AlertCircle, Plus, X } from "lucide-react"
import { toast } from "@/lib/toast-store"

export { AdminUsers as Users }

type Role = "customer" | "pujari" | "admin"
type Status = "active" | "suspended" | "pending"
type User = { id: string; name: string; email: string; role: Role; status: Status; joinDate: string; bookings: number }

const empty = { name: "", email: "", role: "customer" as Role, status: "active" as Status }

export function AdminUsers() {
  const [users, setUsers] = React.useState<User[]>([])
  const [query, setQuery] = React.useState("")
  const [showSearch, setShowSearch] = React.useState(false)
  const [showForm, setShowForm] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [form, setForm] = React.useState(empty)
  const [limit, setLimit] = React.useState(50)
  const [hasMore, setHasMore] = React.useState(false)

  const reload = React.useCallback(async (lim = 50) => {
    const res = await fetch(`/api/admin/users?limit=${lim}`, { credentials: "include", cache: "no-store" }).catch(() => null)
    if (!res || !res.ok) return
    const data = await res.json().catch(() => null) as { users?: User[] } | null
    if (Array.isArray(data?.users)) { setUsers(data.users); setHasMore(data.users.length >= lim) }
  }, [limit])
  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])
  const persist = (next: User[]) => { setUsers(next) }
  const filtered = users.filter(u => !query || u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase()))

  const toggleStatus = () => {
    toast.info("Account suspension requires a status field; use Delete to remove a user, or Edit to change role.")
  }
  const deleteUser = async (id: string) => {
    if (!window.confirm("Delete this user? This cannot be undone.")) return
    const res = await fetch("/api/admin/users?id=" + encodeURIComponent(id), { method: "DELETE", credentials: "include" }).catch(() => null)
    if (!res || !res.ok) { toast.error("Could not delete user."); return }
    persist(users.filter(u => u.id !== id))
    toast.success("User deleted.")
  }
  const startEdit = (u: User) => { setEditingId(u.id); setForm({ name: u.name, email: u.email, role: u.role, status: u.status }); setShowForm(true) }
  const startAdd = () => { setEditingId(null); setForm(empty); setShowForm(true) }
  const submit = async () => {
    if (!form.name.trim() || !form.email.trim()) { toast.error("Name and email are required."); return }
    if (editingId) {
      const res = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id: editingId, name: form.name.trim(), role: form.role }) }).catch(() => null)
      const data = await res?.json().catch(() => null) as { success?: boolean; error?: string } | null
      if (!res?.ok || !data?.success) { toast.error(data?.error || "Could not update user."); return }
      toast.success("User updated.")
    } else {
      const password = window.prompt("Password for the new user (min 6 characters):") || ""
      if (password.length < 6) { toast.error("Password must be at least 6 characters."); return }
      const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), password, role: form.role }) }).catch(() => null)
      const data = await res?.json().catch(() => null) as { success?: boolean; error?: string } | null
      if (!res?.ok || !data?.success) { toast.error(data?.error || "Could not add user."); return }
      toast.success("User added.")
    }
    setShowForm(false); setEditingId(null); setForm(empty)
    await reload()
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h3 className="font-heading text-xl font-bold">Users</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSearch(v => !v)}><Search className="size-4 mr-2" />Search</Button>
            <Button variant="secondary" size="sm" onClick={startAdd}><Plus className="size-4 mr-2" />Add User</Button>
          </div>
        </div>

        {showSearch && <div className="mb-5"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" className="h-10 w-full max-w-md px-3 rounded-xl border border-line bg-surface text-sm" /></div>}

        {showForm && (
          <div className="mb-5 rounded-xl border border-line bg-canvas/60 p-4">
            <div className="flex justify-between items-center mb-3"><h4 className="font-semibold">{editingId ? "Edit user" : "Add user"}</h4><button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-muted"><X className="size-4" /></button></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block"><span className="text-xs font-medium">Name</span><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" /></label>
              <label className="block"><span className="text-xs font-medium">Email</span><input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" /></label>
              <label className="block"><span className="text-xs font-medium">Role</span><select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as Role }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm"><option value="customer">Customer</option><option value="pujari">Pujari</option><option value="admin">Admin</option></select></label>
              <label className="block"><span className="text-xs font-medium">Status</span><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm"><option value="active">Active</option><option value="pending">Pending</option><option value="suspended">Suspended</option></select></label>
            </div>
            <Button className="mt-4" onClick={submit}>{editingId ? "Save changes" : "Add user"}</Button>
          </div>
        )}

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full rounded-xl border border-border">
            <thead><tr className="border-b border-border">
              {["Name", "Email", "Role", "Status", "Join Date", "Bookings", "Actions"].map(h => <th key={h} className="font-medium text-left text-sm text-muted-foreground">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{u.name}</td>
                  <td className="break-all text-sm text-muted-foreground">{u.email}</td>
                  <td className="text-sm capitalize">{u.role}</td>
                  <td><span className={cn("px-2 py-1 rounded text-xs font-medium", u.status === "active" ? "bg-success/10 text-success" : u.status === "suspended" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning")}>{u.status}</span></td>
                  <td className="text-sm text-muted-foreground">{u.joinDate}</td>
                  <td>{u.bookings}</td>
                  <td><div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => toggleStatus()} title={u.status === "active" ? "Suspend" : "Activate"}>{u.status === "active" ? <AlertCircle className="size-3" /> : <CheckCircle className="size-3" />}</Button>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(u)} title="Edit"><Edit className="size-3" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteUser(u.id)} title="Delete"><Trash className="size-3" /></Button>
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No users found.</td></tr>}
            </tbody>
          </table>
        </div>
        {hasMore && <div className="pt-4 flex justify-center"><Button variant="outline" size="sm" onClick={() => { const n = limit + 50; setLimit(n); void reload(n) }}>Load more</Button></div>}
      </div>
    </motion.div>
  )
}
