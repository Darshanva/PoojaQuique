"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import {
  Search,
  Zap,
  MapPin,
  CheckCircle,
  Star,
  MessageCircle,
  Truck,
  Crown,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toneSolid, toneText, toneTint } from "@/lib/tone"

const steps = [
  {
    number: "01",
    title: "Search & Select",
    description: "Enter your location, choose your ceremony, and pick an auspicious date from our integrated Panchang calendar.",
    icon: Search,
    color: "primary",
    features: ["AI-powered matching", "Muhurtha picker", "Language & sect filters"],
  },
  {
    number: "02",
    title: "Instant Match",
    description: "Our algorithm matches you with the best verified Pujari based on proximity, rating, trust score, and availability.",
    icon: Zap,
    color: "secondary",
    features: ["3-hour Blitz mode", "Real-time tracking", "Video call option"],
  },
  {
    number: "03",
    title: "Divine Experience",
    description: "Pujari arrives with all samagri, performs the ceremony, and you rate the experience. Digital invoice & blessings delivered.",
    icon: CheckCircle,
    color: "warning",
    features: ["Digital invoice", "Rating system", "Referral rewards"],
  },
]

const features = [
  {
    icon: MapPin,
    title: "Hyper-Local",
    description: "Pujaris within 5km radius for instant 3-hour booking",
    gradient: "primary",
  },
  {
    icon: Star,
    title: "Trust Score",
    description: "Verified credentials, background checks, and community ratings",
    gradient: "secondary",
  },
  {
    icon: MessageCircle,
    title: "In-App Chat",
    description: "Direct communication with Pujari before and during ceremony",
    gradient: "warning",
  },
  {
    icon: Truck,
    title: "Samagri Delivery",
    description: "Complete ritual materials delivered with the Pujari",
    gradient: "success",
  },
  {
    icon: Crown,
    title: "Premium Support",
    description: "24/7 concierge for PujaQuick Plus members",
    gradient: "premium",
  },
  {
    icon: Sparkles,
    title: "Blessings Guaranteed",
    description: "Satisfaction guarantee or re-book with top-rated Pujari",
    gradient: "primary",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8">
      <div className="particles" />
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-6 text-sm font-medium text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            How It Works
          </span>
          <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-4">
            <span className="text-foreground">Three Steps to</span>{" "}
            <span className="text-primary">Divine Blessings</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            From booking to blessings in just a few taps. Our streamlined process ensures
            you get the right Pujari at the right time, every time.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          {steps.map((step, index) => (
            <StepCard key={step.number} step={step} index={index} />
          ))}
        </motion.div>

        {/* Connecting Line */}
        <div className="hidden md:block relative h-1 mb-16">
          <div className="absolute top-1/2 left-1/6 right-1/6 -translate-y-1/2 h-0.5 bg-border" />
        </div>

        {/* Features Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function StepCard({
  step,
  index,
}: {
  step: (typeof steps)[0]
  index: number
}) {
  const Icon = step.icon

  return (
    <motion.article
      className="relative group"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <Card variant="glass-strong" className="h-full relative overflow-hidden group-hover:shadow-md transition-all duration-500">
        {/* Number Badge */}
        <div className="absolute -top-4 left-6 z-10">
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center font-heading text-2xl font-bold shadow-sm",
            toneSolid(step.color)
          )}>
            {step.number}
          </div>
        </div>

        <CardContent className="pt-10 pb-6">
          {/* Icon */}
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mx-auto",
            toneTint(step.color)
          )}>
            <Icon className={cn("size-8", toneText(step.color))} />
          </div>

          {/* Content */}
          <h3 className="font-heading text-xl font-bold text-foreground mb-3 text-center">{step.title}</h3>
          <p className="text-muted-foreground text-center mb-6 leading-relaxed">{step.description}</p>

          {/* Features */}
          <ul className="space-y-2">
            {step.features.map((feature, i) => (
              <motion.li
                key={i}
                className="flex items-center gap-2 text-sm text-muted-foreground/80"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1, duration: 0.3 }}
              >
                <CheckCircle className="size-4 text-success flex-shrink-0" />
                {feature}
              </motion.li>
            ))}
          </ul>
        </CardContent>

        {/* Soft accent wash on hover */}
        <div className={cn(
          "absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-24 rounded-t-[100px] opacity-0 group-hover:opacity-60 transition-opacity duration-500 pointer-events-none",
          toneTint(step.color)
        )} />
      </Card>
    </motion.article>
  )
}

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof features)[0]
  index: number
}) {
  const Icon = feature.icon

  return (
    <motion.article
      className="group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Card variant="glass" className="h-full group-hover:shadow-md group-hover:border-primary/20 transition-all duration-300">
        <CardContent className="pt-6">
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center mb-5 mx-auto group-hover:scale-110 transition-transform duration-300",
            toneTint(feature.gradient)
          )}>
            <Icon className={cn("size-7", toneText(feature.gradient))} />
          </div>
          <h3 className="font-heading text-lg font-semibold text-foreground mb-2 text-center">{feature.title}</h3>
          <p className="text-sm text-muted-foreground text-center leading-relaxed">{feature.description}</p>
        </CardContent>
      </Card>
    </motion.article>
  )
}