"use client"

import { motion } from "framer-motion"
import { User, Phone, Mail, MapPin, Star, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Profile() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center">
            <span className="font-heading text-2xl font-bold text-white">PQ</span>
          </div>
          <div>
            <h3 className="font-heading text-xl font-bold">Welcome Back!</h3>
            <p className="text-muted-foreground">Your personal spiritual gateway</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="glass p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <User className="size-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Name</p>
                <p className="text-sm text-muted-foreground">John Doe</p>
              </div>
            </div>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <Phone className="size-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Phone</p>
                <p className="text-sm text-muted-foreground">+91 98765 43210</p>
              </div>
            </div>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <Mail className="size-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Email</p>
                <p className="text-sm text-muted-foreground">john@example.com</p>
              </div>
            </div>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <MapPin className="size-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Location</p>
                <p className="text-sm text-muted-foreground">Mumbai, Maharashtra</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Quick Stats</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="font-heading text-2xl font-bold text-primary">500+</p>
              <p className="text-sm text-muted-foreground">Ceremonies Booked</p>
            </div>
            <div className="text-center">
              <p className="font-heading text-2xl font-bold text-primary">4.9</p>
              <p className="text-sm text-muted-foreground">Rating</p>
            </div>
            <div className="text-center">
              <p className="font-heading text-2xl font-bold text-primary">1L+</p>
              <p className="text-sm text-muted-foreground">Families Served</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}