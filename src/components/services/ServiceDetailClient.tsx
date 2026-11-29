"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sparkles,
  Church,
  Star,
  Calendar,
  Clock,
  IndianRupee,
  User,
  Star as StarIcon,
  Shield,
  CheckCircle,
  X,
  Phone,
  Flame,
  ChevronRight,
  ArrowRight,
  Package,
  XCircle,
  Info,
  MessageSquare,
  Video,
  Award,
  Truck,
  BookOpen as BookOpenIcon,
  Home,
  Moon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toneBorder, toneText, toneTint } from "@/lib/tone"
import { useBookingsStore } from "@/lib/bookings-store"

interface ServiceDetailClientProps {
  slug: string
}

interface ServiceData {
  id: string
  name: string
  category: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  duration: string
  price: number
  popular: boolean
  description: string
  significance: string
  inclusions: string[]
  samagri: { item: string; quantity: string | number; included: boolean }[]
  optionalAddons: { name: string; price: number; duration: string }[]
  muhurtha: { date: string; time: string; nakshatra: string; quality: string }[]
  faq: { q: string; a: string }[]
}

const serviceData: Record<string, ServiceData> = {
  "ganesh-puja": {
    id: "ganesh-puja",
    name: "Ganesh Puja",
    category: "Popular",
    icon: Sparkles,
    color: "primary",
    duration: "1.5 - 2 hours",
    price: 2100,
    popular: true,
    description: "Lord Ganesh, the remover of obstacles and deity of new beginnings, is worshipped at the start of any auspicious endeavor. This puja invokes his blessings for success, wisdom, and prosperity.",
    significance: "Ganesh Puja is performed before starting any new venture, business, education, or journey. It removes obstacles (Vighna) and ensures smooth progress. Traditionally done on Ganesh Chaturthi, Wednesdays, or before any important event.",
    inclusions: [
      "Complete puja with 16 upacharas (offerings)",
      "Ganesh Atharvashirsha recitation",
      "108 names chanting (Ashtottara Shatanamavali)",
      "Modak prasad distribution",
      "Aarti and mantra pushpam",
      "Digital certificate of completion",
    ],
    samagri: [
      { item: "Ganesh idol/photo", quantity: 1, included: true },
      { item: "Red flowers (Hibiscus/Rose)", quantity: "21", included: true },
      { item: "Durva grass", quantity: "21 blades", included: true },
      { item: "Modak/Ladoo", quantity: "21 pcs", included: true },
      { item: "Coconut", quantity: 1, included: true },
      { item: "Incense sticks", quantity: 1, included: true },
      { item: "Ghee lamp", quantity: 1, included: true },
      { item: "Kumkum, Haldi, Chandan", quantity: "Set", included: true },
      { item: "Janeu (Sacred thread)", quantity: 1, included: true },
      { item: "Betel leaves & nuts", quantity: 5, included: true },
      { item: "Fruits (Banana, Apple)", quantity: 5, included: true },
      { item: "Panchamrit ingredients", quantity: "Set", included: true },
    ],
    optionalAddons: [
      { name: "Ganesh Homam (Fire ritual)", price: 3500, duration: "+1 hour" },
      { name: "1008 Modak offering", price: 2100, duration: "+30 min" },
      { name: "Silver Ganesh idol (to keep)", price: 5500, duration: "Included" },
      { name: "Video recording of ceremony", price: 1500, duration: "Included" },
    ],
    muhurtha: [
      { date: "2024-12-15", time: "06:30 AM - 08:30 AM", nakshatra: "Hasta", quality: "Excellent" },
      { date: "2024-12-18", time: "07:00 AM - 09:00 AM", nakshatra: "Chitra", quality: "Very Good" },
      { date: "2024-12-20", time: "06:45 AM - 08:45 AM", nakshatra: "Swati", quality: "Good" },
      { date: "2024-12-22", time: "07:15 AM - 09:15 AM", nakshatra: "Vishakha", quality: "Excellent" },
    ],
    faq: [
      {
        q: "Can this be done at home?",
        a: "Yes, Ganesh Puja is traditionally performed at home. Our Pujari will bring all necessary samagri and guide you through the complete ritual."
      },
      {
        q: "What is the best day for Ganesh Puja?",
        a: "Wednesday is considered most auspicious for Ganesh Puja. Ganesh Chaturthi (monthly) and Sankashti Chaturthi are especially powerful days."
      },
      {
        q: "Do I need to fast?",
        a: "Fasting is not mandatory but recommended until the puja is complete. Light sattvic food can be consumed if needed."
      },
      {
        q: "How long does the ceremony take?",
        a: "The standard puja takes 1.5-2 hours. With Homam addon, it extends to 3 hours."
      },
    ],
  },
  "lakshmi-puja": {
    id: "lakshmi-puja",
    name: "Lakshmi Puja",
    category: "Popular",
    icon: Star,
    color: "warning",
    duration: "2 - 2.5 hours",
    price: 3500,
    popular: true,
    description: "Goddess Lakshmi, the divine consort of Lord Vishnu, bestows wealth, prosperity, and abundance. This puja invokes her eight forms (Ashta Lakshmi) for comprehensive prosperity.",
    significance: "Lakshmi Puja is essential for financial growth, business success, and household prosperity. Performed on Fridays, Diwali, Purnima, or during Lakshmi Panchami. The Ashta Lakshmi invocation covers wealth, grain, courage, progeny, victory, knowledge, strength, and fortune.",
    inclusions: [
      "Ashta Lakshmi invocation with 16 upacharas",
      "Sri Suktam recitation (Vedic hymn for wealth)",
      "Lakshmi Ashtottara Shatanamavali (108 names)",
      "Kanakadhara Stotram chanting",
      "Special lotus flower offering",
      "Prasad distribution and aarti",
      "Digital certificate of completion",
    ],
    samagri: [
      { item: "Lakshmi idol/photo", quantity: 1, included: true },
      { item: "Lotus flowers (Pink/White)", quantity: 8, included: true },
      { item: "Red roses", quantity: 108, included: true },
      { item: "Gold/silver coins", quantity: 5, included: true },
      { item: "Coconut with husk", quantity: 1, included: true },
      { item: "Sweets (Kheer, Ladoo)", quantity: "Assorted", included: true },
      { item: "Ghee lamps", quantity: 8, included: true },
      { item: "Kumkum, Haldi, Chandan", quantity: "Set", included: true },
      { item: "Rice grains (Akshata)", quantity: "Small bowl", included: true },
      { item: "Betel leaves & nuts", quantity: 8, included: true },
      { item: "Fruits & dry fruits", quantity: "Assorted", included: true },
      { item: "Panchamrit ingredients", quantity: "Set", included: true },
    ],
    optionalAddons: [
      { name: "Lakshmi Homam with Sri Suktam", price: 5500, duration: "+1.5 hours" },
      { name: "Kanakadhara Yantra installation", price: 4500, duration: "+30 min" },
      { name: "Gold-plated Lakshmi coin (to keep)", price: 3500, duration: "Included" },
      { name: "Business/Office specific rituals", price: 2500, duration: "+45 min" },
    ],
    muhurtha: [
      { date: "2024-12-13", time: "06:00 PM - 08:30 PM", nakshatra: "Rohini", quality: "Excellent" },
      { date: "2024-12-20", time: "05:45 PM - 08:15 PM", nakshatra: "Pushya", quality: "Excellent" },
      { date: "2024-12-27", time: "06:15 PM - 08:45 PM", nakshatra: "Uttara Phalguni", quality: "Very Good" },
      { date: "2025-01-03", time: "06:00 PM - 08:30 PM", nakshatra: "Hasta", quality: "Good" },
    ],
    faq: [
      {
        q: "Is this only for Diwali?",
        a: "No, Lakshmi Puja can be performed on any Friday, Purnima, or during favorable nakshatras like Rohini, Pushya, Uttara Phalguni. Monthly Lakshmi Panchami is also very auspicious."
      },
      {
        q: "Can this help with business growth?",
        a: "Yes, we offer a business-specific addon that includes rituals for office/shop prosperity, debt clearance, and client attraction."
      },
      {
        q: "What should I wear?",
        a: "Clean, traditional attire in red, yellow, or gold colors is recommended. Avoid black."
      },
    ],
  },
  "wedding-ceremony": {
    id: "wedding-ceremony",
    name: "Wedding Ceremony",
    category: "Life Ceremonies",
    icon: Church,
    color: "premium",
    duration: "4+ hours",
    price: 15000,
    popular: false,
    description: "The most important samskara in Hindu tradition. Complete Vedic wedding ceremony with all rituals from Kanyadaan to Saptapadi, performed by experienced Pujaris who customize per community traditions.",
    significance: "Vivah Sanskar is the 13th samskara, uniting two souls for dharma, artha, kama, and moksha.",
    inclusions: [
      "Pre-wedding: Ganesh Puja, Punyaha Vachanam, Navagraha Puja",
      "Main ceremony: Kanyadaan, Mangal Phere (4/7), Saptapadi",
      "Mangalsutra & Sindoor ceremony",
      "Ashirvad from elders and Pujari",
      "Digital photo/video highlights",
    ],
    samagri: [
      { item: "Mandap decoration guidance", quantity: "As needed", included: false },
      { item: "Jewelry for bride", quantity: "As per custom", included: false },
    ],
    optionalAddons: [
      { name: "Post-wedding Satyanarayan Katha", price: 4200, duration: "+3 hours" },
      { name: "Video recording", price: 2500, duration: "Included" },
    ],
    muhurtha: [
      { date: "2025-01-15", time: "10:00 AM - 02:00 PM", nakshatra: "Rohini", quality: "Excellent" },
    ],
    faq: [
      { q: "Can this be customized?", a: "Yes, we adapt rituals to your community and family traditions." },
    ],
  },
  "griha-pravesh": {
    id: "griha-pravesh",
    name: "Griha Pravesh (Housewarming)",
    category: "Home & Property",
    icon: Home,
    color: "secondary",
    duration: "3 hours",
    price: 5500,
    popular: true,
    description: "Traditional housewarming ceremony to purify and bless a new home before moving in.",
    significance: "Griha Pravesh removes negative energies and invites prosperity, health, and happiness into the new residence.",
    inclusions: [
      "Vastu Shanti / Ganesh Puja",
      "Havan / Homam",
      "Blessings for all family members",
      "Prasad distribution",
    ],
    samagri: [
      { item: "Kalash & coconut", quantity: 1, included: true },
      { item: "Flowers & leaves", quantity: "Set", included: true },
    ],
    optionalAddons: [
      { name: "Full Vastu correction", price: 4500, duration: "+1.5 hours" },
    ],
    muhurtha: [
      { date: "2025-01-10", time: "07:00 AM - 10:00 AM", nakshatra: "Pushya", quality: "Excellent" },
    ],
    faq: [
      { q: "When should Griha Pravesh be done?", a: "On an auspicious day before or on the day of moving in." },
    ],
  },
  "navagraha-shanti": {
    id: "navagraha-shanti",
    name: "Navagraha Shanti",
    category: "Planetary Peace",
    icon: Moon,
    color: "warning",
    duration: "3 hours",
    price: 6500,
    popular: true,
    description: "Powerful planetary peace ritual to pacify the nine planets and reduce doshas.",
    significance: "Performed to mitigate the negative effects of planetary positions in one's horoscope and bring balance.",
    inclusions: [
      "Navagraha Puja with 16 upacharas",
      "Individual planet mantras",
      "Havan",
      "Prasad",
    ],
    samagri: [
      { item: "Nine grains & colored cloths", quantity: "Set", included: true },
      { item: "Flowers for each planet", quantity: "9 types", included: true },
    ],
    optionalAddons: [
      { name: "Individual Shani / Mangal Shanti", price: 2500, duration: "+1 hour" },
    ],
    muhurtha: [
      { date: "2025-01-20", time: "06:30 AM - 09:30 AM", nakshatra: "Revati", quality: "Very Good" },
    ],
    faq: [
      { q: "Do I need my kundli?", a: "Helpful but not mandatory. We can perform a general Navagraha Shanti." },
    ],
  },
}

const defaultService = {
  id: "ganesh-puja",
  name: "Ganesh Puja",
  category: "Popular",
  icon: Sparkles,
  color: "primary",
  duration: "1.5 - 2 hours",
  price: 2100,
  popular: true,
  description: "Lord Ganesh, the remover of obstacles and deity of new beginnings, is worshipped at the start of any auspicious endeavor.",
  significance: "Ganesh Puja is performed before starting any new venture, business, education, or journey.",
  inclusions: ["Complete puja with 16 upacharas", "Ganesh Atharvashirsha recitation", "108 names chanting", "Modak prasad distribution", "Aarti and mantra pushpam"],
  samagri: [
    { item: "Ganesh idol/photo", quantity: 1, included: true },
    { item: "Red flowers", quantity: "21", included: true },
    { item: "Durva grass", quantity: "21 blades", included: true },
    { item: "Modak/Ladoo", quantity: "21 pcs", included: true },
  ],
  optionalAddons: [
    { name: "Ganesh Homam (Fire ritual)", price: 3500, duration: "+1 hour" },
    { name: "Video recording of ceremony", price: 1500, duration: "Included" },
  ],
  muhurtha: [
    { date: "2024-12-15", time: "06:30 AM - 08:30 AM", nakshatra: "Hasta", quality: "Excellent" },
    { date: "2024-12-18", time: "07:00 AM - 09:00 AM", nakshatra: "Chitra", quality: "Very Good" },
  ],
  faq: [
    { q: "Can this be done at home?", a: "Yes, Ganesh Puja is traditionally performed at home." },
    { q: "What is the best day?", a: "Wednesday is considered most auspicious." },
  ],
}

export function ServiceDetailClient({ slug }: ServiceDetailClientProps) {
  // Support common short aliases used in footer / external links
  const slugAliases: Record<string, string> = {
    wedding: "wedding-ceremony",
    home: "griha-pravesh",
    planetary: "navagraha-shanti",
    custom: "ganesh-puja",
    "griha-pravesh": "griha-pravesh",
    "navagraha-shanti": "navagraha-shanti",
  }

  const resolvedSlug = slugAliases[slug] || slug
  const service = serviceData[resolvedSlug] || defaultService
  const [activeTab, setActiveTab] = React.useState("details")
  const [selectedMuhurtha, setSelectedMuhurtha] = React.useState<string | null>(null)
  const [selectedAddons, setSelectedAddons] = React.useState<string[]>([])
  const [showBookingModal, setShowBookingModal] = React.useState(false)

  const IconComponent = service.icon as React.ComponentType<{ className?: string }>

  const totalAddonPrice = service.optionalAddons
    .filter((a) => selectedAddons.includes(a.name))
    .reduce((sum: number, a) => sum + a.price, 0)

  const totalPrice = service.price + totalAddonPrice

  const toggleAddon = (name: string) => {
    setSelectedAddons((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
        <div className="particles" />
        <div className="grid-pattern" />

        <div className="relative z-10 max-w-7xl mx-auto">
          <motion.div
            className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Left: Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="secondary" className="text-sm">
                  {service.category}
                </Badge>
                {service.popular && (
                  <Badge className="bg-warning text-white font-semibold">
                    Popular
                  </Badge>
                )}
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-6">
                {service.name}
              </h1>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl">
                {service.description}
              </p>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <StatCard icon={Clock} label="Duration" value={service.duration} />
                <StatCard icon={IndianRupee} label="Starting From" value={`₹${service.price.toLocaleString("en-IN")}`} />
                <StatCard icon={StarIcon} label="Rating" value="4.9/5" />
              </div>

              {/* Significance */}
              <div className="glass p-6 rounded-2xl border border-border mb-8">
                <h3 className="font-heading text-lg font-semibold mb-3 flex items-center gap-2">
                  <Info className="size-5 text-primary" />
                  Significance
                </h3>
                <p className="text-muted-foreground leading-relaxed">{service.significance}</p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="xl"
                  className="w-full sm:w-auto gap-3 shadow-sm"
                  onClick={() => setShowBookingModal(true)}
                >
                  <Flame className="size-5" />
                  Book This Ceremony
                </Button>
                <Button
                  size="xl"
                  variant="outline"
                  className="w-full sm:w-auto gap-3"
                  onClick={() => setActiveTab("muhurtha")}
                >
                  <Calendar className="size-5" />
                  Check Auspicious Dates
                </Button>
              </div>
            </div>

            {/* Right: Image/Visual */}
            <div className="relative">
              <motion.div
                className="relative aspect-[4/3] rounded-3xl overflow-hidden glass-strong"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                <div className="absolute inset-0 bg-primary/5" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative z-10 text-center p-8">
                    <div className="w-40 h-40 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <IconComponent className="size-20 text-primary" />
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-foreground mb-2">
                      {service.name}
                    </h3>
                    <p className="text-muted-foreground">
                      {service.duration} • ₹{service.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute top-6 right-6">
                  <Badge className="bg-success/10 text-success border-success/30 mb-2" variant="outline">
                    <CheckCircle className="size-3 mr-1" />
                    Verified Ritual
                  </Badge>
                </div>
                <div className="absolute bottom-6 left-6">
                  <Badge className="bg-primary/20 text-primary border-primary/30" variant="outline">
                    <Shield className="size-3 mr-1" />
                    Certified Pujaris
                  </Badge>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="particles opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="glass w-full justify-center gap-1 p-1 rounded-2xl border border-border">
              <TabsTrigger value="details" className="px-6 py-3 text-sm">
                <BookOpenIcon className="size-4 mr-2" />
                Details
              </TabsTrigger>
              <TabsTrigger value="inclusions" className="px-6 py-3 text-sm">
                <Package className="size-4 mr-2" />
                What&apos;s Included
              </TabsTrigger>
              <TabsTrigger value="samagri" className="px-6 py-3 text-sm">
                <Flame className="size-4 mr-2" />
                Samagri List
              </TabsTrigger>
              <TabsTrigger value="addons" className="px-6 py-3 text-sm">
                <Sparkles className="size-4 mr-2" />
                Add-ons
              </TabsTrigger>
              <TabsTrigger value="muhurtha" className="px-6 py-3 text-sm">
                <Calendar className="size-4 mr-2" />
                Auspicious Dates
              </TabsTrigger>
              <TabsTrigger value="faq" className="px-6 py-3 text-sm">
                <MessageSquare className="size-4 mr-2" />
                FAQ
              </TabsTrigger>
            </TabsList>

            {/* Details Tab */}
            <TabsContent value="details" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <SectionCard title="About This Ceremony" icon={Info}>
                    <p className="text-muted-foreground leading-relaxed">{service.description}</p>
                    <Separator className="my-4" />
                    <p className="text-muted-foreground leading-relaxed">{service.significance}</p>
                  </SectionCard>

                  <SectionCard title="Perfect For" icon={StarIcon}>
                    <ul className="space-y-2">
                      {[
                        "New beginnings & ventures",
                        "Removing obstacles",
                        "Seeking wisdom & success",
                        "Students before exams",
                        "Business launches",
                        "House warming",
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="size-4 text-success" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </SectionCard>
                </div>

                <div className="space-y-6">
                  <SectionCard title="Ceremony Flow" icon={Clock}>
                    <ol className="space-y-3">
                      {[
                        "Punyaha Vachanam (Purification)",
                        "Ganesh Puja (Obstacle removal)",
                        "Kalash Sthapana (Sacred pot installation)",
                        "Main deity invocation & 16 Upacharas",
                        "Mantra chanting & Stotram recitation",
                        "Aarti & Prasad distribution",
                        "Ashirvad (Blessings)",
                      ].map((step, i) => (
                        <li key={step} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <span className="w-8 h-8 rounded-full bg-primary/20 text-primary text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="text-foreground">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </SectionCard>

                  <SectionCard title="What You'll Receive" icon={Package}>
                    <ul className="space-y-2">
                      {[
                        "Complete ritual by verified Pujari",
                        "All samagri (materials) provided",
                        "Digital certificate of completion",
                        "Prasad delivery to your doorstep",
                        "Photo/video highlights (optional)",
                        "Post-ceremony guidance",
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="size-4 text-success" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </SectionCard>
                </div>
              </div>
            </TabsContent>

            {/* Inclusions Tab */}
            <TabsContent value="inclusions" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="grid lg:grid-cols-2 gap-6">
                <SectionCard title="Core Inclusions" icon={CheckCircle}>
                  <ul className="space-y-3">
                    {service.inclusions.map((item: string, i: number) => (
                      <li key={i} className="flex items-center gap-3 p-3 glass rounded-xl">
                        <CheckCircle className="size-5 text-success flex-shrink-0" />
                        <span className="text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </SectionCard>

                <SectionCard title="Pujari Qualifications" icon={Award}>
                  <ul className="space-y-3">
                    {[
                      "Vedic education from recognized Gurukul/Pathshala",
                      "Minimum 10 years ceremony experience",
                      "Background verified (Police + ID)",
                      "Community references checked",
                      "Fluent in Sanskrit & regional languages",
                      "Specialized in this ceremony type",
                      "Regular quality audits & ratings",
                      "Insured for professional liability",
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 p-3 glass rounded-xl">
                        <Shield className="size-5 text-primary flex-shrink-0" />
                        <span className="text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              </div>
            </TabsContent>

            {/* Samagri Tab */}
            <TabsContent value="samagri" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="space-y-6">
                <SectionCard title="Standard Samagri (Included)" icon={Flame}>
                  <div className="overflow-x-auto">
                    <table className="data-table w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-3 font-medium text-muted-foreground">Item</th>
                          <th className="text-center p-3 font-medium text-muted-foreground">Quantity</th>
                          <th className="text-center p-3 font-medium text-muted-foreground">Included</th>
                        </tr>
                      </thead>
                      <tbody>
                        {service.samagri.map((item, i: number) => (
                          <tr key={i} className="border-b border-border/20">
                            <td className="p-3 text-foreground">{item.item}</td>
                            <td className="p-3 text-center text-muted-foreground">{item.quantity}</td>
                            <td className="p-3 text-center">
                              {item.included ? (
                                <CheckCircle className="size-5 text-success mx-auto" />
                              ) : (
                                <XCircle className="size-5 text-muted-foreground/50 mx-auto" />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>

                <SectionCard title="Items You May Provide" icon={User}>
                  <ul className="space-y-2">
                    {[
                      "New clothes for the deity/participants",
                      "Personal jewelry for offering",
                      "Specific fruits/sweets of preference",
                      "Dakshina (offering) for the Pujari",
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Info className="size-4 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </SectionCard>

                <div className="glass p-6 rounded-2xl border border-border">
                  <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                    <Truck className="size-5 text-primary" />
                    Samagri Delivery
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    All included samagri is delivered with the Pujari on the ceremony day.
                    For advance delivery (24+ hours before), select the &ldquo;Early Delivery&rdquo; addon.
                  </p>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <DeliveryOption title="Same Day" desc="Delivered with Pujari" price="Included" />
                    <DeliveryOption title="24 Hours Prior" desc="Morning delivery" price="₹500" />
                    <DeliveryOption title="48 Hours Prior" desc="Detailed setup guide" price="₹900" />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Add-ons Tab */}
            <TabsContent value="addons" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {service.optionalAddons.map((addon) => (
                  <AddonCard
                    key={addon.name}
                    addon={addon}
                    selected={selectedAddons.includes(addon.name)}
                    onToggle={toggleAddon}
                  />
                ))}
              </div>

              {totalAddonPrice > 0 && (
                <motion.div
                  className="fixed bottom-6 right-6 lg:static lg:mt-8 animate-in slide-in-from-bottom-4"
                >
                  <div className="glass-strong p-6 rounded-2xl border border-primary/30 shadow-sm max-w-md lg:max-w-none">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-heading text-lg font-semibold">Selected Add-ons</h3>
                      <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-bold">
                        {selectedAddons.length} item{selectedAddons.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="space-y-2 mb-4">
                      {service.optionalAddons
                        .filter((a) => selectedAddons.includes(a.name))
                        .map((addon) => (
                          <div key={addon.name} className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{addon.name}</span>
                            <span className="font-semibold text-foreground">₹{addon.price.toLocaleString("en-IN")}</span>
                          </div>
                        ))}
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-lg font-bold">
                      <span>Total (Service + Add-ons)</span>
                      <span className="text-primary">₹{totalPrice.toLocaleString("en-IN")}</span>
                    </div>
                    <Button
                      className="w-full mt-4 gap-2 shadow-sm"
                      onClick={() => setShowBookingModal(true)}
                    >
                      <ArrowRight className="size-4" />
                      Proceed to Booking
                    </Button>
                  </div>
                </motion.div>
              )}
            </TabsContent>

            {/* Muhurtha Tab */}
            <TabsContent value="muhurtha" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="space-y-6">
                <div className="glass p-6 rounded-2xl border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-heading text-lg font-semibold">Auspicious Dates (Next 30 Days)</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Calculated using Panchang for your location. Times shown in local timezone.
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-sm">
                      <Calendar className="size-3 mr-1" />
                      Auto-refreshed daily
                    </Badge>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="data-table w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                          <th className="text-center p-3 font-medium text-muted-foreground">Time Window</th>
                          <th className="text-center p-3 font-medium text-muted-foreground">Nakshatra</th>
                          <th className="text-center p-3 font-medium text-muted-foreground">Quality</th>
                          <th className="text-center p-3 font-medium text-muted-foreground">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {service.muhurtha.map((muhurtha, i: number) => (
                          <tr key={i} className={cn(
                            "border-b border-border/20 transition-all",
                            selectedMuhurtha === muhurtha.date && "bg-primary/5"
                          )} onClick={() => setSelectedMuhurtha(muhurtha.date)}>
                            <td className="p-3 font-medium text-foreground">{formatDate(muhurtha.date)}</td>
                            <td className="p-3 text-center text-muted-foreground">{muhurtha.time}</td>
                            <td className="p-3 text-center text-foreground">{muhurtha.nakshatra}</td>
                            <td className="p-3 text-center">
                              <QualityBadge quality={muhurtha.quality} />
                            </td>
                            <td className="p-3 text-center">
                              <Button
                                size="sm"
                                variant={selectedMuhurtha === muhurtha.date ? "default" : "outline"}
                                className="w-full sm:w-auto"
                                onClick={(e) => { e.stopPropagation(); setSelectedMuhurtha(muhurtha.date); }}
                              >
                                {selectedMuhurtha === muhurtha.date ? "Selected" : "Select"}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <InfoCard title="Blitz Mode Available" icon={Flame} color="warning">
                    <p className="text-sm text-muted-foreground">
                      Need it sooner? Our Blitz Mode matches you with a Pujari within 3 hours for any available date.
                    </p>
                    <Button size="sm" variant="outline" className="mt-3 w-full sm:w-auto">
                      Check Blitz Availability
                    </Button>
                  </InfoCard>

                  <InfoCard title="Custom Muhurtha" icon={Calendar} color="primary">
                    <p className="text-sm text-muted-foreground">
                      Have a specific date in mind? Our astrologers can calculate the exact muhurtha for your preferred date and time.
                    </p>
                    <Button size="sm" variant="outline" className="mt-3 w-full sm:w-auto">
                      Request Custom Date
                    </Button>
                  </InfoCard>
                </div>
              </div>
            </TabsContent>

            {/* FAQ Tab */}
            <TabsContent value="faq" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="space-y-4 max-w-3xl">
                {service.faq.map((item, i: number) => (
                  <FAQItem key={i} question={item.q} answer={item.a} />
                ))}

                <div className="glass p-6 rounded-2xl border border-border mt-8">
                  <h3 className="font-heading text-lg font-semibold mb-4">Still have questions?</h3>
                  <p className="text-muted-foreground mb-4">
                    Our support team is available 24/7 to help with any ceremony-related queries.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button variant="outline" className="gap-2">
                      <MessageSquare className="size-4" />
                      Chat with Expert
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <Video className="size-4" />
                      Video Consultation
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <Phone className="size-4" />
                      Call Support
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          service={service}
          selectedMuhurtha={selectedMuhurtha}
          selectedAddons={selectedAddons}
          totalPrice={totalPrice}
          onClose={() => setShowBookingModal(false)}
        />
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="glass p-4 rounded-2xl border border-border text-center">
      <Icon className="size-6 text-primary mx-auto mb-2" />
      <p className="font-heading text-xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <Card variant="glass" className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="size-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  )
}

function AddonCard({ addon, selected, onToggle }: { addon: ServiceData["optionalAddons"][0]; selected: boolean; onToggle: (name: string) => void }) {
  return (
    <motion.div
      className={cn(
        "relative p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer",
        selected
          ? "border-primary bg-primary/5 shadow-sm"
          : "glass border-border hover:border-primary/30 hover:bg-card"
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onToggle(addon.name)}
    >
      {selected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <CheckCircle className="size-4" />
        </div>
      )}

      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
        <Sparkles className="size-6 text-primary" />
      </div>

      <h4 className="font-heading text-lg font-semibold text-foreground mb-1">{addon.name}</h4>
      <p className="text-sm text-muted-foreground mb-3">{addon.duration}</p>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="font-heading text-xl font-bold text-primary">
          ₹{addon.price.toLocaleString("en-IN")}
        </span>
        {selected && (
          <span className="px-2 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-full">
            Added
          </span>
        )}
      </div>
    </motion.div>
  )
}

function QualityBadge({ quality }: { quality: string }) {
  const colors = {
    Excellent: "bg-success/10 text-success border-success/30",
    "Very Good": "bg-primary/20 text-primary border-primary/30",
    Good: "bg-warning/10 text-warning border-warning/30",
    Average: "bg-muted text-muted-foreground border-border",
  }
  return (
    <span className={cn("px-2 py-1 rounded-full text-xs font-semibold", colors[quality as keyof typeof colors] || colors.Good)}>
      {quality}
    </span>
  )
}

function InfoCard({ title, icon: Icon, color, children }: { title: string; icon: React.ComponentType<{ className?: string }>; color: string; children: React.ReactNode }) {
  return (
    <div className={cn("p-5 rounded-2xl border", toneTint(color), toneBorder(color))} >
      <div className="flex items-center gap-2 mb-3">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", toneTint(color))}>
          <Icon className={cn("size-5", toneText(color))} />
        </div>
        <h4 className="font-heading font-semibold text-foreground">{title}</h4>
      </div>
      {children}
    </div>
  )
}

function DeliveryOption({ title, desc, price }: { title: string; desc: string; price: string }) {
  return (
    <div className="glass p-4 rounded-xl text-center border border-border">
      <h5 className="font-heading font-semibold text-foreground mb-1">{title}</h5>
      <p className="text-xs text-muted-foreground mb-2">{desc}</p>
      <span className="text-sm font-bold text-primary">{price}</span>
    </div>
  )
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="glass rounded-2xl border border-border overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-5 flex items-center justify-between text-left"
      >
        <h4 className="font-heading text-base font-semibold text-foreground pr-8">{question}</h4>
        <ChevronRight className={cn("size-5 text-muted-foreground transition-transform", open && "rotate-90")} />
      </button>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-5 border-t border-border">
          <p className="text-muted-foreground leading-relaxed">{answer}</p>
        </div>
      </motion.div>
    </div>
  )
}

function BookingModal({
  service,
  selectedMuhurtha,
  selectedAddons,
  totalPrice,
  onClose,
}: {
  service: ServiceData
  selectedMuhurtha: string | null
  selectedAddons: string[]
  totalPrice: number
  onClose: () => void
}) {
  const [step, setStep] = React.useState(1)
  const [formData, setFormData] = React.useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    preferredDate: selectedMuhurtha || "",
    preferredTime: "",
    notes: "",
  })
  const [minDate] = React.useState<string>(() => (typeof window === "undefined" ? "" : new Date().toISOString().split("T")[0]))
  const { createBooking } = useBookingsStore()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3))
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1))

  const handlePayConfirm = () => {
    if (step !== 3) return
    if (!formData.name || !formData.phone || !formData.address || !formData.city || !formData.pincode) {
      setStep(2)
      return
    }
    setIsSubmitting(true)
    const booking = createBooking({
      ceremony: service.name,
      date: formData.preferredDate || selectedMuhurtha || "To be scheduled",
      pujari: "Verified Pujari",
      pujariId: "p1",
      customerName: formData.name,
      amount: totalPrice,
    })
    setIsSubmitting(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-strong rounded-3xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="font-heading text-xl font-bold">Book {service.name}</h2>
            <p className="text-sm text-muted-foreground">Step {step} of 3</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl glass hover:bg-card transition-all">
            <X className="size-5" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                  step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {step > s ? <CheckCircle className="size-5" /> : s}
                </div>
                <span className="text-xs text-muted-foreground mt-1">
                  {s === 1 ? "Details" : s === 2 ? "Address" : "Payment"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Steps */}
        <div className="p-6 space-y-6">
          {/* Step 1: Ceremony Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-heading text-lg font-semibold">Ceremony Details</h3>
              <div className="glass p-4 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Sparkles className="size-7 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{service.name}</p>
                    <p className="text-sm text-muted-foreground">{service.duration} • ₹{service.price.toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </div>

              {selectedMuhurtha && (
                <div className="glass p-4 rounded-xl border border-success/30">
                  <div className="flex items-center gap-2 text-success mb-2">
                    <Calendar className="size-4" />
                    <span className="font-medium">Auspicious Date Selected</span>
                  </div>
                  <p className="text-sm">{formatDate(selectedMuhurtha)}</p>
                </div>
              )}

              {selectedAddons.length > 0 && (
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-medium mb-2">Selected Add-ons</h4>
                  <div className="space-y-1">
                    {selectedAddons.map((addon) => (
                      <div key={addon} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{addon}</span>
                        <span className="font-medium">
                          ₹{service.optionalAddons.find((a) => a.name === addon)?.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="glass p-4 rounded-xl border border-primary/30">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="font-heading text-xl font-bold text-primary">₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <Button className="w-full shadow-sm" onClick={nextStep}>
                Continue to Address
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}

          {/* Step 2: Address */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-heading text-lg font-semibold">Delivery Address</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="glass-input"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="glass-input"
                  required
                />
              </div>
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="glass-input"
              />
              <input
                type="text"
                placeholder="Full Address"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                className="glass-input"
              />
              <div className="grid sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  className="glass-input"
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  value={formData.pincode}
                  onChange={(e) => handleChange("pincode", e.target.value)}
                  className="glass-input"
                />
                <input
                  type="date"
                  value={formData.preferredDate}
                  onChange={(e) => handleChange("preferredDate", e.target.value)}
                  className="glass-input"
                  min={minDate}
                  suppressHydrationWarning
                />
              </div>
              <textarea
                placeholder="Special instructions (floor, landmark, etc.)"
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                className="glass-input min-h-[80px]"
                rows={3}
              />

              <div className="flex gap-4">
                <Button variant="outline" onClick={prevStep}>
                  <ChevronRight className="size-4 mr-2" style={{ transform: "rotate(180deg)" }} />
                  Back
                </Button>
                <Button className="flex-1 shadow-sm" onClick={nextStep}>
                  Continue to Payment
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-heading text-lg font-semibold">Payment</h3>
              <div className="glass p-4 rounded-xl border border-primary/30">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold">Total Amount</span>
                  <span className="font-heading text-2xl font-bold text-primary">₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>{service.name}</span>
                    <span>₹{service.price.toLocaleString("en-IN")}</span>
                  </div>
                  {selectedAddons.map((addon) => (
                    <div key={addon} className="flex justify-between">
                      <span>{addon}</span>
                      <span>₹{service.optionalAddons.find((a) => a.name === addon)?.price.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 glass rounded-xl cursor-pointer border border-border hover:border-primary/30">
                  <div className="w-5 h-5 rounded border-2 border-primary flex items-center justify-center">
                    <CheckCircle className="size-3 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">UPI / Net Banking / Cards (Razorpay)</p>
                    <p className="text-xs text-muted-foreground">Instant confirmation, secure payment</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 glass rounded-xl cursor-pointer border border-border hover:border-primary/30">
                  <div className="w-5 h-5 rounded border border-muted"></div>
                  <div>
                    <p className="font-medium text-foreground">Wallet Balance</p>
                    <p className="text-xs text-muted-foreground">Use your PujaQuick wallet credits</p>
                  </div>
                </label>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" onClick={prevStep}>
                  <ChevronRight className="size-4 mr-2" style={{ transform: "rotate(180deg)" }} />
                  Back
                </Button>
                <Button className="flex-1 shadow-sm" onClick={handlePayConfirm} disabled={isSubmitting}>
                  <Flame className="size-4 mr-2" />
                  Pay ₹{totalPrice.toLocaleString("en-IN")} & Confirm
                </Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

