"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Sparkles, Zap, Shield, Users, Clock } from "lucide-react"
import { SERVICE_CITIES } from "@/lib/locations"

const services = [
  "Ganesh Puja",
  "Lakshmi Puja",
  "Satyanarayan Katha",
  "Wedding Ceremony",
  "Housewarming (Griha Pravesh)",
  "Navagraha Shanti",
  "Rudrabhishek",
  "Mundan Ceremony",
  "Namkaran Sanskar",
  "Antyeshti (Last Rites)",
]

const cities = [...SERVICE_CITIES]

export function Hero() {
  const router = useRouter()
  const [location, setLocation] = React.useState("Mumbai")
  const [service, setService] = React.useState("Ganesh Puja")
  const [date, setDate] = React.useState("")
  const [minDate] = React.useState<string>(() =>
    typeof window === "undefined" ? "" : new Date().toISOString().split("T")[0]
  )

  const handleLocationChange = (value: string | null) => {
    if (value) setLocation(value)
  }

  const handleServiceChange = (value: string | null) => {
    if (value) setService(value)
  }

  const handleBook = () => {
    const params = new URLSearchParams()
    if (location) params.set("city", location)
    if (service) params.set("service", service)
    if (date) params.set("date", date)
    router.push(`/booking?${params.toString()}`)
  }

  return (
    <section className="relative min-h-dvh flex items-center justify-center overflow-hidden">
      {/* Sunset temple atmosphere */}
      <Image
        src="https://images.unsplash.com/photo-1567591370504-80142b28f1c1?auto=format&fit=crop&w=2400&q=80"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-45"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-background/45 via-background/30 to-background" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-background/55 via-transparent to-transparent" />

      <div className="relative z-10 w-full min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div
          className="text-center animate-in fade-in duration-300"
          
          
          
        >
          {/* Badge */}
          <div
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 rounded-full glass border border-primary/20 mb-6 sm:mb-8 text-center animate-in fade-in duration-300"
            
            
            
          >
            <span
              className="h-2 w-2 animate-pulse rounded-full bg-success"
              
              
            />
            <span className="text-sm font-medium text-primary">🔥 Blitz Mode: 3-Hour Instant Booking</span>
            <span className="text-xs text-muted-foreground hidden min-[480px]:inline">Available in your area</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-heading text-4xl min-[420px]:text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6 [text-shadow:0_1px_18px_rgba(255,248,240,0.85)]">
            <span className="text-foreground">Your Personal</span>{" "}
            <span className="text-primary">Spiritual Gateway</span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed animate-in fade-in duration-300 [text-shadow:0_1px_10px_rgba(255,248,240,0.9)]"
            
            
            
          >
            Instant, Verified, and Traditional. Book certified Pujaris for any ceremony
            with AI-powered matching, real-time tracking, and transparent pricing.
          </p>

          {/* Search Form */}
          <div
            className="max-w-5xl mx-auto animate-in fade-in duration-300"
            
            
            
          >
            <div className="glass-strong rounded-2xl p-4 sm:p-6 shadow-soft">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
                {/* Location */}
                <div className="lg:col-span-3">
                  <label htmlFor="location" className="block text-xs font-medium text-muted-foreground mb-2 text-left">
                    <MapPin className="inline size-3 mr-1" /> Location
                  </label>
                  <Select value={location} onValueChange={handleLocationChange}>
                    <SelectTrigger className="h-12 glass border-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 w-full">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-border">
                      {cities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Service */}
                <div className="lg:col-span-3">
                  <label htmlFor="service" className="block text-xs font-medium text-muted-foreground mb-2 text-left">
                    <Sparkles className="inline size-3 mr-1" /> Service
                  </label>
                  <Select value={service} onValueChange={handleServiceChange}>
                    <SelectTrigger className="h-12 glass border-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 w-full">
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-border max-h-80">
                      {services.map((svc) => (
                        <SelectItem key={svc} value={svc}>
                          {svc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date - use native date (browser shows locale format) */}
                <div className="lg:col-span-3">
                  <label className="block text-xs font-medium text-muted-foreground mb-2 text-left">
                    <Clock className="inline size-3 mr-1" /> Preferred Date
                  </label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-12 glass border-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 w-full"
                    min={minDate}
                    lang="en-IN"
                    suppressHydrationWarning
                  />
                  <p className="text-[10px] text-muted-foreground mt-1 text-left">Format: as per your browser (India: DD/MM/YYYY)</p>
                </div>

                {/* CTA Button - full width on mobile, proper span on desktop */}
                <div className="lg:col-span-3">
                  <Button
                    size="lg"
                    className="w-full h-12 shadow-sm text-base font-semibold"
                    onClick={handleBook}
                  >
                    <Zap className="mr-2 size-5 shrink-0" />
                    Book Now
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div
            className="mt-10 sm:mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 max-w-4xl mx-auto animate-in fade-in duration-300"
            
            
            
          >
            <TrustBadge icon={Shield} label="Verified Pujaris" value="5000+" description="Background checked" />
            <TrustBadge icon={Users} label="Happy Families" value="1L+" description="Served with devotion" />
            <TrustBadge icon={Clock} label="Avg. Response" value="< 15 min" description="Instant matching" />
            <TrustBadge icon={Zap} label="Instant Booking" value="3 Hours" description="Blitz mode available" />
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/50 animate-in fade-in duration-300"
        
        
      >
        <span className="text-xs uppercase tracking-wider">Explore</span>
        <div className="w-6 h-10 border-2 border-primary/30 rounded-full flex justify-center pt-2">
          <div
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary"
            
            
          />
        </div>
      </div>
    </section>
  )
}

function TrustBadge({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  description: string
}) {
  return (
    <div className="glass p-4 sm:p-6 rounded-2xl text-center hover:shadow-md transition-all duration-300 group">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-3 group-hover:bg-primary/20 transition-colors">
        <Icon className="size-6" />
      </div>
      <p className="font-heading text-xl sm:text-2xl font-bold text-foreground break-all">{value}</p>
      <p className="text-sm font-medium text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
    </div>
  )
}
