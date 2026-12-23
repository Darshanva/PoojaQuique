"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, QrCode, Sparkles, Shield, Star, Bell } from "lucide-react"

export function AppDownload() {
  return (
    <section id="download" className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          className="relative overflow-hidden rounded-3xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <Card className="relative p-4 sm:p-6 sm:p-10 lg:p-14 border-border bg-card">
            <div className="absolute inset-0 bg-primary/[0.03] pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
              <div className="text-center lg:text-left max-w-2xl">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6 text-sm font-medium text-primary">
                  <Sparkles className="size-4" />
                  PujaQuick Mobile App
                </span>
                <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 leading-[1.1]">
                  Book Pujaris On The Go
                </h2>
                <p className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
                  Experience PujaQuick on any device. Book ceremonies, track bookings, chat with your pujari, and manage payments — all in one place.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Button size="lg" className="w-full sm:w-auto gap-3 px-6 py-4 min-h-[56px]" asChild>
                    <Link href="/services">
                      <div className="flex flex-col items-start">
                        <span className="text-xs opacity-80">Explore on web</span>
                        <span className="font-heading text-lg font-bold">Book a Ceremony</span>
                      </div>
                      <ArrowRight className="size-5 ml-2" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto gap-3 px-6 py-4 min-h-[56px]" asChild>
                    <Link href="/contact?subject=App%20Launch%20Notify">
                      <div className="flex flex-col items-start">
                        <span className="text-xs text-muted-foreground">Mobile app</span>
                        <span className="font-heading text-lg font-bold text-foreground">Get Launch Notify</span>
                      </div>
                      <Bell className="size-5 ml-2" />
                    </Link>
                  </Button>
                </div>

                <div className="flex items-center gap-4 mt-8 pt-8 border-t border-border justify-center lg:justify-start">
                  <div className="w-14 h-14 rounded-xl bg-canvas border border-border flex items-center justify-center p-2">
                    <QrCode className="size-10 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-heading text-sm font-semibold text-foreground">Use PujaQuick anywhere</p>
                    <p className="text-xs text-muted-foreground">Works on mobile, tablet & desktop web</p>
                  </div>
                </div>
              </div>

              <motion.div className="relative lg:w-1/2 flex-shrink-0" initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.6 }}>
                <div className="glass rounded-3xl p-4 sm:p-6 border border-border max-w-sm mx-auto">
                  <div className="rounded-2xl bg-canvas border border-border p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-bold text-foreground">PujaQuick</span>
                      <span className="text-[10px] px-2 py-1 rounded-full bg-success/10 text-success font-semibold">LIVE</span>
                    </div>
                    {[
                      { icon: Shield, title: "Verified Pujaris", desc: "Background checked & certified", color: "text-success bg-success/10" },
                      { icon: Star, title: "Trusted by families", desc: "Real reviews & transparent pricing", color: "text-warning bg-warning/10" },
                      { icon: Bell, title: "Real-time updates", desc: "Booking & availability notifications", color: "text-primary bg-primary/10" },
                    ].map((f) => (
                      <div key={f.title} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
                        <span className={`w-10 h-10 rounded-lg grid place-items-center ${f.color}`}><f.icon className="size-5" /></span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{f.title}</p>
                          <p className="text-[11px] text-muted-foreground">{f.desc}</p>
                        </div>
                      </div>
                    ))}
                    <Button className="w-full" asChild><Link href="/booking">Book a Puja Now</Link></Button>
                  </div>
                </div>
              </motion.div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
