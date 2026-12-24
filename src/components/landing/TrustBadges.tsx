"use client"

import * as React from "react"
import { Landmark, Award, Shield, Users, Star, Heart } from "lucide-react"

const trustBadges = [
  { icon: Shield, label: "Background Verified", description: "Police & ID verification" },
  { icon: Award, label: "Certified Pujaris", description: "Vedic education verified" },
  { icon: Users, label: "Community Rated", description: "100,000+ reviews" },
  { icon: Star, label: "Quality Guaranteed", description: "Satisfaction or re-book" },
  { icon: Heart, label: "Ethical Pricing", description: "No hidden charges" },
  { icon: Landmark, label: "Temple Affiliated", description: "500+ partner temples" },
]

const partnerTemples = [
  { name: "Siddhivinayak Temple", location: "Mumbai", rating: 4.9 },
  { name: "Golden Temple", location: "Amritsar", rating: 4.9 },
  { name: "Tirupati Balaji", location: "Tirumala", rating: 4.8 },
  { name: "Vaishno Devi", location: "Katra", rating: 4.9 },
  { name: "Shirdi Sai Baba", location: "Shirdi", rating: 4.8 },
  { name: "Mahakaleshwar", location: "Ujjain", rating: 4.9 },
  { name: "Kashi Vishwanath", location: "Varanasi", rating: 4.8 },
  { name: "Jagannath Temple", location: "Puri", rating: 4.7 },
]

export function TrustBadges() {
  return (
    <section id="trust" className="relative py-14 sm:py-28 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Trust Badges */}
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-20 animate-in fade-in duration-300"
          
          
          
        >
          {trustBadges.map((badge, index) => (
            <div
              key={badge.label}
              className="glass p-4 sm:p-6 rounded-2xl text-center hover:shadow-md transition-all duration-300 animate-in fade-in duration-300"
              
              
              
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-3">
                <badge.icon className="size-6" />
              </div>
              <p className="font-heading text-sm font-semibold text-foreground">{badge.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
            </div>
          ))}
        </div>

        {/* Partner Temples */}
        <div
          
          
          
          
         className="animate-in fade-in duration-300">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-4 text-sm font-medium text-primary">
              Trusted by Devotees Worldwide
            </span>
            <h3 className="font-heading text-3xl sm:text-4xl font-bold mb-2">
              <span className="text-foreground">Partner</span>{" "}
              <span className="text-primary">Temples</span>
            </h3>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Officially affiliated with India&apos;s most revered temples for authentic ceremonies
            </p>
          </div>

          {/* Marquee */}
          <div className="overflow-hidden">
            <Marquee temples={partnerTemples} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Marquee({ temples }: { temples: typeof partnerTemples }) {
  const [paused, setPaused] = React.useState(false)

  return (
    <div
      className="flex gap-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <MarqueeInner temples={temples} paused={paused} />
      <MarqueeInner temples={temples} paused={paused} reverse />
    </div>
  )
}

function MarqueeInner({ temples, paused, reverse }: { temples: typeof partnerTemples; paused: boolean; reverse?: boolean }) {
  return (
    <div
      className="animate-marquee flex gap-4 whitespace-nowrap"
      
      
      style={{ animationPlayState: paused ? "paused" : "running" }}
    >
      {temples.map((temple) => (
        <div
          key={temple.name}
          className="glass px-4 sm:px-6 py-4 rounded-2xl flex items-center gap-3 sm:gap-4 min-w-[240px] sm:min-w-[280px] hover:shadow-md transition-all duration-300 cursor-pointer"
          
        >
          <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center flex-shrink-0">
            <Landmark className="size-6 text-warning" />
          </div>
          <div>
            <p className="font-heading text-sm font-semibold text-foreground">{temple.name}</p>
            <p className="text-xs text-muted-foreground">{temple.location}</p>
          </div>
          <div className="flex items-center gap-1 text-warning ml-auto">
            <Star className="size-3.5 fill-current" />
            <span className="text-sm font-semibold">{temple.rating}</span>
          </div>
        </div>
      ))}
    </div>
  )
}