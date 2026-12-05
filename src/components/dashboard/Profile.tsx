/* eslint-disable @next/next/no-img-element */
"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { User, Phone, Mail, MapPin, Camera, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth/AuthProvider"

type ProfileData = { name: string; phone: string; email: string; location: string; photo: string }

export function Profile() {
  const { user } = useAuth()
  const key = `pujaquick_profile_${user?.id ?? "guest"}`
  const [editing, setEditing] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [form, setForm] = React.useState<ProfileData>(() => {
    if (typeof window === "undefined") return { name: "", phone: "", email: "", location: "Mumbai, Maharashtra", photo: "" }
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) return JSON.parse(raw) as ProfileData
    } catch {}
    return {
      name: user?.name || "",
      phone: user?.phone || "",
      email: user?.email || "",
      location: "Mumbai, Maharashtra",
      photo: "",
    }
  })

  React.useEffect(() => {
    if (!user) return
    queueMicrotask(() => {
      setForm((prev) => ({
        name: prev.name || user.name || "",
        phone: prev.phone || user.phone || "",
        email: prev.email || user.email || "",
        location: prev.location || "Mumbai, Maharashtra",
        photo: prev.photo || "",
      }))
    })
  }, [user])

  const initial = (form.name || user?.name || "G").charAt(0).toUpperCase()

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setForm((p) => ({ ...p, photo: String(reader.result || "") }))
    reader.readAsDataURL(file)
  }

  const save = () => {
    try { window.localStorage.setItem(key, JSON.stringify(form)) } catch {}
    setEditing(false)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center overflow-hidden">
                {form.photo ?  <img src={form.photo} alt="Profile" className="w-full h-full object-cover" /> : <span className="font-heading text-2xl font-bold text-white">{initial}</span>}
              </div>
              <label className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-card border border-border shadow-sm grid place-items-center cursor-pointer hover:bg-muted" title="Upload photo">
                <Camera className="size-4 text-muted-foreground" />
                <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
              </label>
            </div>
            <div>
              <h3 className="font-heading text-xl font-bold">Welcome back{form.name ? `, ${form.name.split(" ")[0]}` : ""}!</h3>
              <p className="text-muted-foreground">Manage your profile details</p>
            </div>
          </div>
          <Button variant={editing ? "outline" : "default"} onClick={() => setEditing((v) => !v)}>{editing ? "Cancel" : "Edit Profile"}</Button>
        </div>

        {saved && <div className="mb-4 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-medium text-success">Profile saved.</div>}

        <div className="grid sm:grid-cols-2 gap-4">
          {([
            ["name", "Name", User, "Your name"],
            ["phone", "Phone", Phone, "+91 ..."],
            ["email", "Email", Mail, "you@example.com"],
            ["location", "Location", MapPin, "City, State"],
          ] as const).map(([keyName, label, Icon, placeholder]) => (
            <div key={keyName} className="glass p-4 rounded-xl">
              <div className="flex items-center gap-3">
                <Icon className="size-5 text-primary shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground text-sm">{label}</p>
                  {editing ? (
                    <input value={form[keyName]} onChange={(e) => setForm((p) => ({ ...p, [keyName]: e.target.value }))} placeholder={placeholder} className="mt-1 w-full h-9 px-3 rounded-lg border border-line bg-surface text-sm" />
                  ) : (
                    <p className="text-sm text-muted-foreground truncate">{form[keyName] || "Not set"}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {editing && (
          <div className="mt-5">
            <Button onClick={save} className="gap-2"><Save className="size-4" />Save Profile</Button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Quick Stats</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center"><p className="font-heading text-2xl font-bold text-primary">0</p><p className="text-sm text-muted-foreground">Ceremonies Booked</p></div>
            <div className="text-center"><p className="font-heading text-2xl font-bold text-primary">4.9</p><p className="text-sm text-muted-foreground">Rating</p></div>
            <div className="text-center"><p className="font-heading text-2xl font-bold text-primary">0</p><p className="text-sm text-muted-foreground">Reviews</p></div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
