"use client"
import { useRouter } from "next/navigation"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Star,
  Shield,
  CheckCircle,
  Award,
  BookOpen,
  Calendar,
  Phone,
  MessageSquare,
  Video,
  Sparkles,
  Flame,
  Users,
  X,
  ChevronRight,
  ArrowRight,
  MapPin,
  User,
  GraduationCap,
  Briefcase,
  Verified,
  TrendingUp,
  BarChart2,
  Languages,
  Clock as ClockLucide,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toneText, toneTint } from "@/lib/tone"

interface PujariProfileClientProps {
  pujariId: string
}

interface PujariData {
  id: string
  name: string
  image: string | null
  rating: number
  reviews: number
  languages: string[]
  sects: string[]
  priceRange: string
  distance: string
  specialties: string[]
  experience: string
  education: string
  verified: boolean
  trustScore: number
  availableNow: boolean
  nextAvailable: string
  location: string
  phone: string
  email: string
  about: string
  certificates: { name: string; issuer: string; year: string }[]
  reviewsList: { id: number; name: string; date: string; rating: number; service: string; text: string; verified: boolean }[]
  services: { name: string; price: number; duration: string; popular: boolean }[]
  availability: { date: string; slots: string[] }[]
  trustScoreBreakdown: {
    verification: number
    ratings: number
    experience: number
    responsiveness: number
    completionRate: number
  }
}

const mockPujariData: Record<string, PujariData> = {
  "1": {
    id: "1",
    name: "Pandit Rajesh Sharma",
    image: null,
    rating: 4.9,
    reviews: 234,
    languages: ["Hindi", "English", "Sanskrit"],
    sects: ["Smarta", "Shaiva"],
    priceRange: "₹2,100 - ₹5,500",
    distance: "2.3 km",
    specialties: ["Ganesh Puja", "Satyanarayan Katha", "Griha Pravesh", "Navagraha Shanti"],
    experience: "15 years",
    education: "Shastri, Varanasi",
    verified: true,
    trustScore: 96,
    availableNow: true,
    nextAvailable: "Today 2:00 PM",
    location: "Andheri West, Mumbai",
    phone: "+91 98765 43210",
    email: "rajesh.sharma@pujaquick.com",
    about: "Pandit Rajesh Sharma comes from a lineage of Vedic scholars spanning five generations. He completed his Shastri degree from the prestigious Banaras Hindu University, Varanasi, specializing in Karmakanda (ritual procedures) and Jyotish (astrology). With over 15 years of experience conducting ceremonies across Mumbai, he is known for his precise pronunciation, deep understanding of ritual significance, and compassionate approach to guiding families through important life events.",
    certificates: [
      { name: "Shastri (Vedic Studies)", issuer: "Banaras Hindu University", year: "2008" },
      { name: "Karmakanda Certification", issuer: "All India Vedic Academy", year: "2010" },
      { name: "Jyotish Praveena", issuer: "Bharatiya Vidya Bhavan", year: "2012" },
      { name: "Background Verification", issuer: "PujaQuick Trust & Safety", year: "2024" },
      { name: "Police Clearance Certificate", issuer: "Mumbai Police", year: "2024" },
    ],
    reviewsList: [
      { id: 1, name: "Priya Sharma", date: "2024-11-15", rating: 5, service: "Ganesh Puja", text: "Booked a Ganesh Puja for my son's birthday at 6 PM, and Pujari ji arrived by 8:30 PM with all samagri! The ceremony was beautiful, and he explained every mantra's meaning. The Blitz mode is truly magical.", verified: true },
      { id: 2, name: "Rajesh & Anita Patel", date: "2024-10-28", rating: 5, service: "Wedding Ceremony", text: "Our wedding Pujari was incredible — he guided us through every ritual with such patience and wisdom. The AI matching found someone who spoke Gujarati fluently and knew our community traditions perfectly. Worth every rupee.", verified: true },
      { id: 3, name: "Dr. Venkatesh Iyer", date: "2024-10-10", rating: 5, service: "Griha Pravesh", text: "Moved into our new home and needed a Griha Pravesh urgently. PujaQuick delivered a verified Pujari within 2.5 hours! He brought all materials, performed the Vastu Puja beautifully, and even blessed our home office. Exceptional service.", verified: true },
      { id: 4, name: "Meera Krishnan", date: "2024-09-22", rating: 5, service: "Navagraha Shanti", text: "Was skeptical about booking online, but the Trust Score system gave me confidence. My Pujari had 4.9 rating with 200+ reviews. He performed Navagraha Shanti for my father's health — the dedication was palpable. Highly recommend.", verified: true },
      { id: 5, name: "Amit & Sunita Singh", date: "2024-09-05", rating: 5, service: "Satyanarayan Katha", text: "Booked for our anniversary Satyanarayan Katha. The Pujari arrived early, set up everything, and the katha was so engaging our teenage kids actually listened! Digital invoice, rating, and photos all in the app. Modern meets traditional perfectly.", verified: true },
    ],
    services: [
      { name: "Ganesh Puja", price: 2100, duration: "1.5 hrs", popular: true },
      { name: "Satyanarayan Katha", price: 4200, duration: "3 hrs", popular: true },
      { name: "Griha Pravesh", price: 5500, duration: "3 hrs", popular: true },
      { name: "Navagraha Shanti", price: 6500, duration: "3 hrs", popular: true },
      { name: "Rudrabhishek", price: 5100, duration: "2.5 hrs", popular: false },
      { name: "Mundan Ceremony", price: 3100, duration: "1.5 hrs", popular: false },
      { name: "Namkaran Sanskar", price: 2800, duration: "1.5 hrs", popular: false },
      { name: "Vastu Shanti", price: 4500, duration: "2.5 hrs", popular: false },
    ],
    availability: [
      { date: "2024-12-15", slots: ["09:00 AM", "11:00 AM", "04:00 PM", "06:00 PM"] },
      { date: "2024-12-16", slots: ["10:00 AM", "02:00 PM", "05:00 PM"] },
      { date: "2024-12-17", slots: ["09:30 AM", "12:00 PM", "04:30 PM"] },
      { date: "2024-12-18", slots: ["08:00 AM", "11:00 AM", "03:00 PM", "06:30 PM"] },
      { date: "2024-12-19", slots: ["10:00 AM", "01:00 PM", "05:00 PM"] },
      { date: "2024-12-20", slots: ["09:00 AM", "11:30 AM", "04:00 PM"] },
    ],
    trustScoreBreakdown: {
      verification: 98,
      ratings: 95,
      experience: 90,
      responsiveness: 97,
      completionRate: 99,
    },
  },
}

export function PujariProfileClient({ pujariId }: PujariProfileClientProps) {
  const router = useRouter()
  const [dbPujari, setDbPujari] = React.useState<Record<string, unknown> | null>(null)
  const [dbLoaded, setDbLoaded] = React.useState(false)
  const [realReviews, setRealReviews] = React.useState<PujariData["reviewsList"]>([])
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/availability", { cache: "no-store", credentials: "include" }).then(async (r) => r.json()).then((d: { availability?: Array<Record<string, unknown>> }) => {
      if (cancelled) return
      const row = (d.availability || []).find((p) => String(p.id) === pujariId) || null
      setDbPujari(row); setDbLoaded(true)
    }).catch(() => { if (!cancelled) setDbLoaded(true) })
    fetch("/api/reviews?pujariId=" + encodeURIComponent(pujariId), { cache: "no-store" }).then(async (r) => r.json()).then((d: { reviews?: Array<Record<string, unknown>> }) => {
      if (cancelled || !Array.isArray(d.reviews)) return
      setRealReviews(d.reviews.map((r, i) => ({ id: i + 1, name: String((r.user as { name?: string } | undefined)?.name || "Devotee"), date: String(r.createdAt || "").slice(0, 10), rating: Number(r.rating || 5), service: "Puja Service", text: String(r.comment || ""), verified: true })))
    }).catch(() => null)
    return () => { cancelled = true }
  }, [pujariId])
  const base = mockPujariData[pujariId] || mockPujariData["1"]
  const serviceRows = (dbPujari?.serviceRows as Array<{ name?: string; fixedPrice?: number | null; minPrice?: number | null; durationMin?: number | null }> | undefined) || []
  const availRows = (dbPujari?.availability as Array<{ dayOfWeek?: number; startTime?: string; isActive?: boolean }> | undefined) || []
  const generatedAvailability = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i)
    const slots = availRows.filter((a) => a.isActive !== false && a.dayOfWeek === d.getDay()).map((a) => String(a.startTime || ""))
    return { date: d.toISOString().slice(0, 10), slots: slots.length ? slots : ["09:00 AM", "11:00 AM", "04:00 PM"] }
  })
  const pujari: PujariData = dbPujari ? {
    ...base,
    id: String(dbPujari.id),
    name: String(dbPujari.name || base.name),
    rating: Number(dbPujari.ratingAvg || 0),
    reviews: Number(dbPujari.reviewCount || 0),
    languages: (dbPujari.languages as string[]) || [],
    specialties: ((dbPujari.services as string[]) || []).length ? (dbPujari.services as string[]) : ((dbPujari.specialities as string[]) || []),
    experience: dbPujari.experienceYrs ? String(dbPujari.experienceYrs) + " years" : "Experienced",
    verified: Boolean(dbPujari.isVerified),
    trustScore: Number(dbPujari.trustScore || 0),
    availableNow: Boolean(dbPujari.isOnline),
    nextAvailable: dbPujari.isOnline ? "Available now" : "By appointment",
    location: String(dbPujari.city || "India"),
    about: String(dbPujari.bio || dbPujari.shopName || base.about),
    reviewsList: realReviews,
    services: serviceRows.map((sr) => ({ name: String(sr.name || "Puja"), price: Number(sr.fixedPrice ?? sr.minPrice ?? 0), duration: sr.durationMin ? String(sr.durationMin) + " min" : base.services[0]?.duration || "90 min", popular: false })),
    availability: generatedAvailability,
  } : base
  if (!dbLoaded) {
    return <div className="min-h-[40vh] flex items-center justify-center text-sm text-muted-foreground">Loading pujari profile...</div>
  }
  if (!dbPujari && pujariId !== "1") {
    return <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground"><p>Pujari not found.</p><a className="text-primary hover:underline font-medium" href="/search">Find pujaris</a></div>
  }
  const [activeTab, setActiveTab] = React.useState("about")
  const [showBookingModal, setShowBookingModal] = React.useState(false)
  const [showAllReviews, setShowAllReviews] = React.useState(false)

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="particles" />
        <div className="grid-pattern" />

        <div className="relative z-10 max-w-7xl mx-auto">
          <motion.div
            className="grid lg:grid-cols-3 gap-8 lg:gap-12 items-start"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Left: Profile Info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-start gap-6">
                <Avatar className="w-28 h-28">
                  {pujari.image && <AvatarImage src={pujari.image} alt={pujari.name} />}
                  <AvatarFallback className="text-3xl font-heading font-bold bg-primary text-white">
                    {pujari.name.split(" ").map((n: string) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 pt-2">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="font-heading text-3xl sm:text-4xl font-bold">{pujari.name}</h1>
                    {pujari.verified && (
                      <Badge variant="secondary" className="gap-1.5">
                        <Verified className="size-3.5" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg text-muted-foreground mb-3">{pujari.education} • {pujari.experience} experience</p>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-4" />
                      {pujari.location} • {pujari.distance}
                    </span>
                    <span className="flex items-center gap-1">
                      <Languages className="size-4" />
                      {pujari.languages.length} languages
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="size-4" />
                      {pujari.specialties.length} specialties
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatCard icon={Star} label="Rating" value={`${pujari.rating}/5`} subValue={`${pujari.reviews} reviews`} color="warning" />
                <StatCard icon={Shield} label="Trust Score" value={`${pujari.trustScore}%`} subValue="Excellent" color="success" />
                <StatCard icon={Users} label="Families Served" value={`${(pujari.reviews * 1.2).toFixed(0)}k+`} subValue="Happy clients" color="primary" />
                <StatCard icon={TrendingUp} label="Completion Rate" value={`${pujari.trustScoreBreakdown.completionRate}%`} subValue="On-time ceremonies" color="secondary" />
              </div>

              {/* Trust Score Breakdown */}
              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart2 className="size-5 text-primary" />
                    Trust Score Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    {Object.entries(pujari.trustScoreBreakdown).map(([key, value]) => (
                      <TrustScoreBar key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} value={value} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Quick Actions */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <Card variant="glass-strong" className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-warning flex items-center justify-center">
                      <Flame className="size-6 text-white" />
                    </div>
                    <div>
                      <p className="font-heading text-lg font-semibold">Blitz Mode Available</p>
                      <p className="text-sm text-muted-foreground">Ready within 3 hours</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">Next available: {pujari.nextAvailable}</p>
                  <Button className="w-full gap-2 shadow-sm" size="lg" onClick={() => setShowBookingModal(true)}>
                    <Sparkles className="size-5" />
                    Book Now
                  </Button>
                  <Button variant="outline" className="w-full gap-2 mt-3" onClick={() => router.push("/dashboard/chat?with=pujari-1&name=Pandit%20Rajesh%20Sharma")}><MessageSquare className="size-4" />Chat with Pujari</Button>
                  <Button variant="outline" className="w-full gap-2 mt-2" onClick={() => router.push("/dashboard/chat?with=pujari-1&name=Pandit%20Rajesh%20Sharma")}><Video className="size-4" />Video Consultation</Button>
                </Card>

                <Card variant="glass">
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold mb-4">Contact</h3>
                    <div className="space-y-3">
                      <ContactItem icon={Phone} label="Phone" value={pujari.phone} />
                      <ContactItem icon={MessageSquare} label="Email" value={pujari.email} />
                      <ContactItem icon={MapPin} label="Location" value={pujari.location} />
                    </div>
                  </CardContent>
                </Card>

                <Card variant="glass">
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold mb-4">Languages</h3>
                    <div className="flex flex-wrap gap-2">
                      {pujari.languages.map((lang: string) => (
                        <Badge key={lang} variant="secondary" className="px-3 py-1.5">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card variant="glass">
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold mb-4">Sects</h3>
                    <div className="flex flex-wrap gap-2">
                      {pujari.sects.map((sect: string) => (
                        <Badge key={sect} variant="outline" className="px-3 py-1.5">
                          {sect}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="py-8 lg:py-12 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="particles opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="glass w-full justify-center gap-1 p-1 rounded-2xl border border-border">
              <TabsTrigger value="about" className="px-6 py-3 text-sm">
                <User className="size-4 mr-2" />
                About
              </TabsTrigger>
              <TabsTrigger value="services" className="px-6 py-3 text-sm">
                <BookOpen className="size-4 mr-2" />
                Services
              </TabsTrigger>
              <TabsTrigger value="reviews" className="px-6 py-3 text-sm">
                <Star className="size-4 mr-2" />
                Reviews ({pujari.reviews})
              </TabsTrigger>
              <TabsTrigger value="certificates" className="px-6 py-3 text-sm">
                <Award className="size-4 mr-2" />
                Certificates
              </TabsTrigger>
              <TabsTrigger value="trust" className="px-6 py-3 text-sm">
                <Shield className="size-4 mr-2" />
                Trust Score
              </TabsTrigger>
              <TabsTrigger value="availability" className="px-6 py-3 text-sm">
                <Calendar className="size-4 mr-2" />
                Availability
              </TabsTrigger>
            </TabsList>

            {/* About Tab */}
            <TabsContent value="about" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <SectionCard title="About Me" icon={User}>
                    <p className="text-muted-foreground leading-relaxed">{pujari.about}</p>
                  </SectionCard>

                  <SectionCard title="Education & Training" icon={GraduationCap}>
                    <ul className="space-y-3">
                      {[
                        { degree: "Shastri (Vedic Studies)", school: "Banaras Hindu University, Varanasi", year: "2008" },
                        { degree: "Karmakanda Certification", school: "All India Vedic Academy", year: "2010" },
                        { degree: "Jyotish Praveena", school: "Bharatiya Vidya Bhavan", year: "2012" },
                      ].map((edu, i) => (
                        <li key={i} className="flex items-start gap-4 p-4 glass rounded-xl">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <GraduationCap className="size-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{edu.degree}</p>
                            <p className="text-sm text-muted-foreground">{edu.school}</p>
                            <p className="text-xs text-muted-foreground/70">{edu.year}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </SectionCard>
                </div>

                <div className="space-y-6">
                  <SectionCard title="Specialties" icon={Sparkles}>
                    <div className="flex flex-wrap gap-2">
                      {pujari.specialties.map((spec: string) => (
                        <Badge key={spec} variant="secondary" className="px-3 py-1.5 text-sm">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </SectionCard>

                  <SectionCard title="Verification Status" icon={Shield}>
                    <div className="space-y-3">
                      {[
                        { label: "Background Check", status: "Verified", icon: CheckCircle, color: "text-success" },
                        { label: "Police Clearance", status: "Verified", icon: CheckCircle, color: "text-success" },
                        { label: "Identity Verification", status: "Verified", icon: CheckCircle, color: "text-success" },
                        { label: "Education Verification", status: "Verified", icon: CheckCircle, color: "text-success" },
                        { label: "Reference Check", status: "Verified", icon: CheckCircle, color: "text-success" },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 glass rounded-xl">
                          <div className="flex items-center gap-3">
                            <item.icon className={cn("size-5", item.color)} />
                            <span className="font-medium text-foreground">{item.label}</span>
                          </div>
                          <Badge variant="secondary" className="gap-1">
                            <item.icon className="size-3" />
                            {item.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                </div>
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="space-y-4">
                {pujari.services.map((service: { name: string; price: number; duration: string; popular: boolean }, index: number) => (
                  <motion.div
                    key={service.name}
                    className="glass group flex items-center justify-between p-5 rounded-2xl transition-all duration-300 hover:shadow-md hover:border-primary/20"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.4 }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Sparkles className="size-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-heading text-lg font-semibold text-foreground">{service.name}</h4>
                          {service.popular && (
                            <Badge className="bg-warning text-white font-semibold">
                              Popular
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{service.duration}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-xl font-bold text-primary">₹{service.price.toLocaleString("en-IN")}</p>
                      <p className="text-xs text-muted-foreground">Starting price</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="space-y-6">
                {/* Rating Summary */}
                <Card variant="glass">
                  <CardContent className="pt-6">
                    <div className="grid lg:grid-cols-2 gap-8">
                      <div className="text-center lg:text-left">
                        <p className="font-heading text-6xl font-bold text-foreground">{pujari.rating}</p>
                        <div className="flex items-center justify-center lg:justify-start gap-2 mt-2">
                          <Star className="size-6 fill-warning text-warning" />
                          <span className="text-lg text-muted-foreground">Based on {pujari.reviews} reviews</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {[5, 4, 3, 2, 1].map((star) => (
                          <RatingBar key={star} star={star} percentage={star === 5 ? 85 : star === 4 ? 12 : star === 3 ? 2 : star === 2 ? 1 : 0} />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Reviews List */}
                <div className="space-y-4">
                  {(showAllReviews ? pujari.reviewsList : pujari.reviewsList.slice(0, 3)).map((review: { id: number; name: string; date: string; rating: number; service: string; text: string; verified: boolean }, index: number) => (
                    <motion.article
                      key={review.id}
                      className="glass p-6 rounded-2xl border border-border"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.4 }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="text-sm font-bold bg-primary/20 text-primary">
                              {review.name.split(" ").map((n: string) => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-foreground">{review.name}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(review.date)} • {review.service}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className={cn("size-4 fill-current", s <= review.rating ? "text-warning" : "text-muted-foreground/30")} />
                          ))}
                          {review.verified && (
                            <Badge variant="secondary" className="ml-2 gap-1 text-xs">
                              <CheckCircle className="size-3" />
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">&ldquo;{review.text}&rdquo;</p>
                    </motion.article>
                  ))}
                </div>

                <div className="text-center">
                  <Button variant="outline" size="lg" className="gap-2" onClick={() => setShowAllReviews((v) => !v)}>
                    {showAllReviews ? "Show fewer reviews" : `View all ${pujari.reviewsList.length} reviews`}
                    <ChevronRight className={`size-4 transition-transform ${showAllReviews ? "rotate-90" : ""}`} />
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Certificates Tab */}
            <TabsContent value="certificates" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pujari.certificates.map((cert: { name: string; issuer: string; year: string }, index: number) => (
                  <motion.article
                    key={cert.name}
                    className="glass group p-6 rounded-2xl border border-border hover:shadow-md hover:border-primary/20 transition-all duration-300"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.4 }}
                  >
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Award className="size-7 text-primary" />
                    </div>
                    <h4 className="font-heading text-lg font-semibold text-foreground mb-1">{cert.name}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{cert.issuer}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="text-xs text-muted-foreground">Issued: {cert.year}</span>
                      <Badge variant="secondary" className="gap-1 text-xs">
                        <CheckCircle className="size-3" />
                        Verified
                      </Badge>
                    </div>
                  </motion.article>
                ))}
              </div>
            </TabsContent>

            {/* Trust Score Tab */}
            <TabsContent value="trust" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="grid lg:grid-cols-2 gap-8">
                <div>
                  <Card variant="glass">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="size-5 text-primary" />
                        Trust Score Components
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-6">
                      {Object.entries(pujari.trustScoreBreakdown).map(([key, value]) => (
                        <TrustScoreBar key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} value={value} />
                      ))}
                    </CardContent>
                  </Card>

                  <Card variant="glass">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="size-5 text-primary" />
                        What This Means
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ul className="space-y-3">
                        {[
                          { title: "95%+ Verification", desc: "All background checks, education, and references verified" },
                          { title: "95%+ Ratings", desc: "Consistently high ratings from 200+ families" },
                          { title: "90%+ Experience", desc: "15+ years conducting ceremonies with expertise" },
                          { title: "97%+ Responsiveness", desc: "Average response time under 15 minutes" },
                          { title: "99%+ Completion", desc: "Near-perfect ceremony completion rate" },
                        ].map((item, i) => (
                          <li key={i} className="flex items-start gap-3 p-3 glass rounded-xl">
                            <div className="w-8 h-8 rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
                              <CheckCircle className="size-4 text-success" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{item.title}</p>
                              <p className="text-sm text-muted-foreground">{item.desc}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <Card variant="glass-strong">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="size-5 text-success" />
                        Overall Trust Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-center py-8">
                      <div className="relative w-48 h-48 mx-auto mb-6">
                        <CircularProgress value={pujari.trustScore} size={192} strokeWidth={8} />
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                          <span className="font-heading text-4xl font-bold text-foreground">{pujari.trustScore}%</span>
                          <span className="text-sm text-muted-foreground">Trust Score</span>
                        </div>
                      </div>
                      <p className="text-muted-foreground mb-6">Exceptional trustworthiness based on verification, ratings, experience, responsiveness, and completion rate.</p>
                      <Badge variant="secondary" className="gap-2">
                        <Shield className="size-3" />
                        Verified Excellence
                      </Badge>
                    </CardContent>
                  </Card>

                  <Card variant="glass" className="mt-6">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="size-5 text-primary" />
                        Community Trust
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <TrustStat value={`${(pujari.reviews * 1.2).toFixed(0)}k+`} label="Families Served" />
                        <TrustStat value="98%" label="Recommendation Rate" />
                        <TrustStat value="< 15 min" label="Avg Response Time" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Availability Tab */}
            <TabsContent value="availability" className="mt-8 animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading text-xl font-semibold">Available Slots (Next 7 Days)</h3>
                    <p className="text-sm text-muted-foreground">Select a date and time for your ceremony</p>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <Sparkles className="size-3" />
                    Blitz Mode Available
                  </Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {pujari.availability.map((day: { date: string; slots: string[] }, index: number) => (
                    <motion.article
                      key={day.date}
                      className="glass p-5 rounded-2xl border border-border hover:border-primary/30 transition-all"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.4 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-heading text-lg font-semibold">{formatDate(day.date)}</p>
                          <p className="text-sm text-muted-foreground">{getDayName(day.date)}</p>
                        </div>
                        <Badge variant="secondary" className="gap-1">
                          <ClockLucide className="size-3" />
                          {day.slots.length} slots
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {day.slots.map((slot: string) => (
                          <Button key={slot} variant="outline" size="sm" className="px-3 py-1.5" onClick={() => { setShowBookingModal(true) }}>
                            {slot}
                          </Button>
                        ))}
                      </div>
                    </motion.article>
                  ))}
                </div>

                <div className="glass p-6 rounded-2xl border border-border">
                  <h4 className="font-heading font-semibold mb-4 flex items-center gap-2">
                    <Sparkles className="size-5 text-warning" />
                    Blitz Mode - 3 Hour Booking
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Need a Pujari urgently? Our Blitz Mode matches you with available Pujaris within 3 hours.
                    Available for most ceremonies including Ganesh Puja, Satyanarayan Katha, and Griha Pravesh.
                  </p>
                  <Button className="gap-2" onClick={() => setShowBookingModal(true)}>
                    <Sparkles className="size-4" />
                    Check Blitz Availability
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal pujari={pujari} onClose={() => setShowBookingModal(false)} />
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, subValue, color }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; subValue: string; color: string }) {
  return (
    <Card variant="glass">
      <CardContent className="pt-6 text-center">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3", toneTint(color))}>
          <Icon className={cn("size-6", toneText(color))} />
        </div>
        <p className="font-heading text-2xl font-bold text-foreground mb-1">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xs text-muted-foreground/70 mt-1">{subValue}</p>
      </CardContent>
    </Card>
  )
}

function TrustScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">{value}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
      </div>
    </div>
  )
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <Card variant="glass">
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

function ContactItem({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 glass rounded-xl">
      <Icon className="size-5 text-primary" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}

function RatingBar({ star, percentage }: { star: number; percentage: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground w-8 text-right">{star}★</span>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-warning rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, delay: 0.1 }}
        />
      </div>
      <span className="text-xs text-muted-foreground w-10">{percentage}%</span>
    </div>
  )
}

function CircularProgress({ value, size = 192, strokeWidth = 8 }: { value: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-muted-foreground/20"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="url(#trust-gradient)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
        style={{ filter: "url(#glow)" }}
      />
      <defs>
        <linearGradient id="trust-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5847D6" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  )
}

function TrustStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="p-4">
      <p className="font-heading text-2xl font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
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

function getDayName(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-IN", { weekday: "long" })
}

function BookingModal({
  pujari,
  onClose,
}: {
  pujari: PujariData
  onClose: () => void
}) {
  const router = useRouter()
  const [step, setStep] = React.useState(1)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-strong rounded-3xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="font-heading text-xl font-bold">Book {pujari.name}</h2>
            <p className="text-sm text-muted-foreground">Step {step} of 3</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl glass hover:bg-card transition-all">
            <X className="size-5" />
          </button>
        </div>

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

        <div className="p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-heading text-lg font-semibold">Ceremony Details</h3>
              <p className="text-muted-foreground">Select your ceremony and preferred date to continue.</p>
              <Button className="w-full shadow-sm" onClick={() => setStep(2)}>
                Continue
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-heading text-lg font-semibold">Address & Contact</h3>
              <p className="text-muted-foreground">Where should the Pujari come?</p>
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ChevronRight className="size-4 mr-2" style={{ transform: "rotate(180deg)" }} />
                  Back
                </Button>
                <Button className="flex-1 shadow-sm" onClick={() => setStep(3)}>
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-heading text-lg font-semibold">Payment</h3>
              <div className="glass p-4 rounded-2xl border border-primary/30 text-center">
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="font-heading text-3xl font-bold text-primary">₹{pujari.priceRange.split(" - ")[0]}</p>
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ChevronRight className="size-4 mr-2" style={{ transform: "rotate(180deg)" }} />
                  Back
                </Button>
                <Button className="flex-1 shadow-sm" onClick={() => { router.push("/booking") }}><Flame className="size-4 mr-2" />Pay & Confirm Booking</Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}