"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Sparkles,
  Heart,
  Home,
  Flower2,
  Baby,
  Church,
  Star,
  Moon,
  Sun,
  Leaf,
  BookOpen,
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"

const serviceCategories = [
  {
    id: "popular",
    label: "Popular",
    icon: Sparkles,
    services: [
      { id: "ganesh", name: "Ganesh Puja", icon: Sparkles, duration: "1.5 hrs", price: "₹2,100", popular: true },
      { id: "lakshmi", name: "Lakshmi Puja", icon: Star, duration: "2 hrs", price: "₹3,500", popular: true },
      { id: "satyanarayan", name: "Satyanarayan Katha", icon: BookOpen, duration: "3 hrs", price: "₹4,200", popular: true },
      { id: "rudrabhishek", name: "Rudrabhishek", icon: Flower2, duration: "2.5 hrs", price: "₹5,100", popular: true },
    ],
  },
  {
    id: "ceremonies",
    label: "Life Ceremonies",
    icon: Heart,
    services: [
      { id: "wedding", name: "Wedding Ceremony", icon: Church, duration: "4+ hrs", price: "₹15,000", popular: false },
      { id: "engagement", name: "Engagement (Roka)", icon: Heart, duration: "2 hrs", price: "₹5,500", popular: false },
      { id: "mundan", name: "Mundan Ceremony", icon: Baby, duration: "1.5 hrs", price: "₹3,100", popular: false },
      { id: "namkaran", name: "Namkaran Sanskar", icon: Baby, duration: "1.5 hrs", price: "₹2,800", popular: false },
    ],
  },
  {
    id: "home",
    label: "Home & Property",
    icon: Home,
    services: [
      { id: "griha-pravesh", name: "Griha Pravesh", icon: Home, duration: "3 hrs", price: "₹5,500", popular: true },
      { id: "vastu", name: "Vastu Shanti", icon: Leaf, duration: "2.5 hrs", price: "₹4,500", popular: false },
      { id: "bhoomi", name: "Bhoomi Puja", icon: Leaf, duration: "2 hrs", price: "₹3,800", popular: false },
      { id: "office", name: "Office Opening", icon: Sun, duration: "2 hrs", price: "₹4,200", popular: false },
    ],
  },
  {
    id: "planetary",
    label: "Planetary Peace",
    icon: Moon,
    services: [
      { id: "navagraha", name: "Navagraha Shanti", icon: Moon, duration: "3 hrs", price: "₹6,500", popular: true },
      { id: "shani", name: "Shani Shanti", icon: Star, duration: "2.5 hrs", price: "₹4,800", popular: false },
      { id: "mangal", name: "Mangal Dosh Nivaran", icon: Calendar, duration: "2 hrs", price: "₹4,200", popular: false },
      { id: "kaal-sarp", name: "Kaal Sarp Dosh", icon: Sparkles, duration: "3.5 hrs", price: "₹7,200", popular: false },
    ],
  },
]

const allServices = serviceCategories.flatMap((cat) => cat.services)

export function Services() {
  const [activeCategory, setActiveCategory] = React.useState("all")
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")

  const filteredServices = activeCategory === "all"
    ? allServices
    : allServices.filter((s) => serviceCategories.find((c) => c.id === activeCategory)?.services.includes(s))

  return (
    <section id="services" className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8">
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
            Our Spiritual Services
          </span>
          <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-4">
            <span className="text-foreground">Explore</span>{" "}
            <span className="text-primary">Ceremonies</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            From daily prayers to life&apos;s biggest milestones &mdash; find the perfect Pujari for every occasion
            with transparent pricing and verified experts.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          className="flex flex-wrap justify-center gap-2 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <CategoryButton
            label="All"
            icon={Sparkles}
            active={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
          />
          {serviceCategories.map((cat) => (
            <CategoryButton
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              active={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            />
          ))}
        </motion.div>

        {/* View Toggle */}
        <motion.div
          className="flex justify-end mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <div className="glass rounded-xl p-1 flex items-center gap-1">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-2 rounded-lg transition-all duration-200",
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-label="Grid view"
            >
              <div className="w-5 h-5 grid grid-cols-2 gap-1">
                <div className="bg-current/50 rounded" />
                <div className="bg-current/50 rounded" />
                <div className="bg-current/50 rounded" />
                <div className="bg-current/50 rounded" />
              </div>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "p-2 rounded-lg transition-all duration-200",
                viewMode === "list"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-label="List view"
            >
              <div className="w-5 h-5 flex flex-col gap-1">
                <div className="h-1 bg-current/50 rounded" />
                <div className="h-1 bg-current/50 rounded" />
                <div className="h-1 bg-current/50 rounded" />
              </div>
            </button>
          </div>
        </motion.div>

        {/* Services Grid/List */}
        <motion.div
          className={cn(
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              : "space-y-4"
          )}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {filteredServices.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              viewMode={viewMode}
            />
          ))}
        </motion.div>

        {/* View All Button */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Button size="lg" variant="glass" className="gap-2">
            View All Services
            <Sparkles className="size-4" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}

function CategoryButton({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
        active
          ? "bg-primary/10 text-primary border border-primary/30 shadow-sm"
          : "glass text-muted-foreground hover:text-foreground hover:bg-card border border-border"
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Icon className="size-4" />
      {label}
    </motion.button>
  )
}

function ServiceCard({
  service,
  index,
  viewMode,
}: {
  service: (typeof allServices)[0]
  index: number
  viewMode: "grid" | "list"
}) {
  const IconComponent = service.icon as React.ComponentType<{ className?: string }>

  if (viewMode === "list") {
    return (
      <motion.article
        className="glass group flex items-center gap-6 p-4 rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
      >
        <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
          <IconComponent className="size-8 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-heading text-lg font-semibold text-foreground truncate">{service.name}</h3>
            {service.popular && (
              <span className="px-2 py-0.5 text-xs font-bold bg-warning text-white rounded-full">
                Popular
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Duration: {service.duration} • Starting at {service.price}</p>
        </div>
        <Button size="sm" variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary">
          Book Now
        </Button>
      </motion.article>
    )
  }

  return (
    <motion.article
      className="glass group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20 hover:-translate-y-1"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Card variant="glass" className="h-full border-border">
        <div className="aspect-square relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-300" />
          <div className="relative z-10 flex items-center justify-center h-full p-6">
            <motion.div
              className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300"
              whileHover={{ rotate: 5 }}
            >
              <IconComponent className="size-10 text-primary" />
            </motion.div>
          </div>
          {service.popular && (
            <div className="absolute top-4 right-4">
              <span className="px-3 py-1 text-xs font-bold bg-warning text-white rounded-full">
                Popular
              </span>
            </div>
          )}
        </div>
        <CardContent className="pt-4 pb-2">
          <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{service.name}</h3>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <span className="size-4" />{service.duration}
            </span>
            <span className="font-semibold text-foreground text-primary">{service.price}</span>
          </div>
          <Button className="w-full" variant="default" size="sm">
            Book Now
          </Button>
        </CardContent>
      </Card>
    </motion.article>
  )
}