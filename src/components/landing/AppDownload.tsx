"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, Phone, QrCode, Sparkles, Shield, Star, Download } from "lucide-react"
import { cn } from "@/lib/utils"
import { toneText, toneTint } from "@/lib/tone"

export function AppDownload() {
  return (
    <section id="download" className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Main Download Card */}
        <motion.div
          className="relative overflow-hidden rounded-3xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <Card className="relative p-6 sm:p-10 lg:p-14 border-border bg-card">
            <div className="absolute inset-0 bg-primary/[0.03] pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
              {/* Content */}
              <div className="text-center lg:text-left max-w-2xl">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6 text-sm font-medium text-primary">
                  <Sparkles className="size-4" />
                  PujaQuick Mobile App
                </span>

                <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 leading-[1.1]">
                  Book Pujaris On The Go
                </h2>

                <p className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
                  Experience the full power of PujaQuick in your pocket. Instant booking, real-time tracking,
                  in-app chat, and digital blessings — all at your fingertips.
                </p>

                {/* App Store Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Button
                    size="lg"
                    variant="default"
                    className="w-full sm:w-auto gap-3 px-6 py-4 text-left min-h-[64px]"
                    onClick={() => {}}
                  >
                    <div className="flex flex-col items-start">
                      <span className="text-xs opacity-70">Download on the</span>
                      <span className="font-heading text-xl font-bold">App Store</span>
                    </div>
                    <ArrowRight className="size-6 ml-2" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto gap-3 px-6 py-4 text-left min-h-[64px]"
                    onClick={() => {}}
                  >
                    <div className="flex flex-col items-start">
                      <span className="text-xs text-muted-foreground">Get it on</span>
                      <span className="font-heading text-xl font-bold text-foreground">Google Play</span>
                    </div>
                    <ArrowRight className="size-6 ml-2" />
                  </Button>
                </div>

                {/* QR Code */}
                <div className="flex items-center gap-4 mt-8 pt-8 border-t border-border justify-center lg:justify-start">
                  <div className="w-14 h-14 rounded-xl bg-canvas border border-border flex items-center justify-center p-2">
                    <QrCode className="size-10 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-heading text-sm font-semibold text-foreground">Scan to download</p>
                    <p className="text-xs text-muted-foreground">Available on iOS & Android</p>
                  </div>
                </div>
              </div>

              {/* Phone Mockup */}
              <motion.div
                className="relative lg:w-1/2 flex-shrink-0"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                whileHover={{ y: -10, scale: 1.01 }}
              >
                <PhoneMockup />
              </motion.div>
            </div>
          </Card>

          {/* Floating Feature Cards */}
          <div className="absolute -top-4 -right-4 lg:-top-8 lg:-right-8 hidden lg:block">
            <FloatingFeatureCard
              icon={Shield}
              title="Verified Pujaris"
              description="Background checked & certified"
              gradient="success"
              delay={0}
            />
            <FloatingFeatureCard
              icon={Star}
              title="Trust Score"
              description="AI-powered reliability rating"
              gradient="primary"
              delay={0.1}
            />
            <FloatingFeatureCard
              icon={Download}
              title="Offline Mode"
              description="Access bookings anywhere"
              gradient="secondary"
              delay={0.2}
            />
          </div>
        </motion.div>

        {/* Features Below */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 lg:mt-20"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <AppFeature
            icon={Phone}
            title="One-Tap Booking"
            description="Book any ceremony in 30 seconds with smart defaults and saved preferences"
            gradient="primary"
          />
          <AppFeature
            icon={Sparkles}
            title="Live Tracking"
            description="Real-time Pujari location, ETA, and ceremony progress updates"
            gradient="secondary"
          />
          <AppFeature
            icon={Shield}
            title="Secure Payments"
            description="UPI, Cards, NetBanking with Razorpay — instant refunds on cancellation"
            gradient="warning"
          />
        </motion.div>
      </div>
    </section>
  )
}

function PhoneMockup() {
  return (
    <div className="relative">
      {/* Phone Frame */}
      <div className="relative w-[320px] mx-auto aspect-[9/19.5] rounded-[48px] bg-ink p-1.5 shadow-[0_30px_60px_rgba(15,23,42,0.18)]">
        <div className="w-full h-full rounded-[46px] bg-card overflow-hidden relative">
          {/* Dynamic Island */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[120px] h-6 rounded-[12px] bg-ink z-10" />

          {/* Screen Content */}
          <div className="w-full h-full p-4 pt-12 overflow-y-auto">
            {/* Status Bar */}
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 px-2">
              <span>9:41</span>
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-3 rounded-full bg-success" />
                <span className="w-10 h-5 rounded bg-border" />
              </div>
            </div>

            {/* App Header */}
            <div className="flex items-center justify-between mb-6 px-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <span className="text-white font-heading text-lg">PQ</span>
                </div>
                <div>
                  <p className="font-heading text-base font-semibold text-foreground">PujaQuick</p>
                  <p className="text-xs text-muted-foreground">Your Spiritual Gateway</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-canvas border border-border flex items-center justify-center">
                <span className="text-muted-foreground text-xs">🔔</span>
              </div>
            </div>

            {/* Search Bar */}
            <div className="rounded-2xl bg-canvas border border-border px-4 py-3 mb-6 flex items-center gap-3">
              <span className="text-muted-foreground">🔍</span>
              <span className="text-muted-foreground/70 flex-1 text-sm">Search ceremonies, Pujaris...</span>
              <span className="text-muted-foreground">🎤</span>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-4 gap-2 mb-6 px-2">
              {[
                { icon: "🙏", label: "Book Now" },
                { icon: "⚡", label: "Blitz Mode" },
                { icon: "📅", label: "Muhurtha" },
                { icon: "💰", label: "Wallet" },
              ].map((action) => (
                <div key={action.label} className="rounded-xl bg-canvas border border-border p-3 text-center">
                  <p className="text-2xl mb-1">{action.icon}</p>
                  <p className="text-xs font-medium text-foreground">{action.label}</p>
                </div>
              ))}
            </div>

            {/* Upcoming Booking */}
            <div className="border border-border bg-canvas rounded-2xl p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <span className="text-warning text-xl">🕉️</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Upcoming Ceremony</p>
                  <p className="font-heading text-base font-semibold text-foreground truncate">Ganesh Puja - Tomorrow 10:00 AM</p>
                  <p className="text-xs text-muted-foreground">Pujari Rajesh Sharma • 2.3 km away</p>
                </div>
                <span className="px-3 py-1 text-xs font-bold bg-warning text-white rounded-full">
                  Confirmed
                </span>
              </div>
            </div>

            {/* Recent Services */}
            <div className="px-2">
              <p className="font-heading text-sm font-semibold text-foreground mb-3">Recent Services</p>
              <div className="space-y-2">
                {[
                  { name: "Ganesh Puja", time: "2 days ago", status: "Completed", color: "text-success" },
                  { name: "Griha Pravesh", time: "1 week ago", status: "Completed", color: "text-success" },
                  { name: "Satyanarayan Katha", time: "2 weeks ago", status: "Rated 5★", color: "text-warning" },
                ].map((item) => (
                  <div key={item.name} className="rounded-xl bg-canvas border border-border p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <span className="text-primary text-lg">🙏</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.time}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-medium ${item.color}`}>{item.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Nav */}
          <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border px-2 pb-2">
            <div className="flex items-center justify-around">
              {[
                { icon: "🏠", label: "Home", active: true },
                { icon: "📅", label: "Bookings", active: false },
                { icon: "⚡", label: "Blitz", active: false },
                { icon: "👤", label: "Profile", active: false },
              ].map((nav) => (
                <div
                  key={nav.label}
                  className={`flex flex-col items-center gap-1 px-3 py-2 ${
                    nav.active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <span className="text-xl">{nav.icon}</span>
                  <span className="text-xs font-medium">{nav.label}</span>
                  {nav.active && (
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FloatingFeatureCard({
  icon: Icon,
  title,
  description,
  gradient,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  gradient: string
  delay: number
}) {
  return (
    <motion.div
      className="absolute rounded-2xl border border-border bg-card p-4 min-w-[200px] shadow-soft"
      style={{ top: 20 + delay * 100, right: 20 + delay * 50 }}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.4 + delay, duration: 0.5 }}
    >
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", toneTint(gradient))}>
        <Icon className={cn("size-5", toneText(gradient))} />
      </div>
      <p className="font-heading text-sm font-semibold text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </motion.div>
  )
}

function AppFeature({
  icon: Icon,
  title,
  description,
  gradient,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  gradient: string
}) {
  return (
    <Card className="group hover:shadow-md transition-shadow duration-300">
      <CardContent className="pt-6 text-center">
        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300", toneTint(gradient))}>
          <Icon className={cn("size-7", toneText(gradient))} />
        </div>
        <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  )
}
