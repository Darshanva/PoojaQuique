"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Calendar as CalendarIcon,
  Flame,
  Sparkles,
  Shield,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  CreditCard,
  Banknote,
  Smartphone,
  User,
  Zap,
  Star,
  Package,
  MapPin,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { useBookingsStore } from "@/lib/bookings-store"
import {
  subscribeAvailability,
  getAvailabilitySnapshot,
  getServerAvailabilitySnapshot,
} from "@/lib/availability"
import { matchAvailablePujaris, NO_PUJARI_MESSAGE } from "@/lib/pujari-registry"
import { SERVICE_CITIES } from "@/lib/locations"
import { startRazorpayCheckout } from "@/lib/razorpay"
import { useAuth } from "@/components/auth/AuthProvider"

function subscribeNoop() {
  return () => {}
}
function getMounted() {
  return true
}
function getServerMounted() {
  return false
}

interface BookingClientProps {
  initialData?: {
    serviceId?: string
    pujariId?: string
    selectedDate?: string
    selectedMuhurtha?: string
    city?: string
  }
}

const mockServices = [
  { id: "ganesh-puja", name: "Ganesh Puja", duration: "1.5 hrs", price: 2100, popular: true },
  { id: "lakshmi-puja", name: "Lakshmi Puja", duration: "2 hrs", price: 3500, popular: true },
  { id: "satyanarayan-katha", name: "Satyanarayan Katha", duration: "3 hrs", price: 4200, popular: true },
  { id: "griha-pravesh", name: "Griha Pravesh", duration: "3 hrs", price: 5500, popular: true },
  { id: "navagraha-shanti", name: "Navagraha Shanti", duration: "3 hrs", price: 6500, popular: true },
  { id: "wedding", name: "Wedding Ceremony", duration: "4+ hrs", price: 15000, popular: false },
  { id: "mundan", name: "Mundan Ceremony", duration: "1.5 hrs", price: 3100, popular: false },
  { id: "namkaran", name: "Namkaran Sanskar", duration: "1.5 hrs", price: 2800, popular: false },
]

const mockPujaris = [
  { id: "1", name: "Pandit Rajesh Sharma", rating: 4.9, distance: "2.3 km", specialties: ["Ganesh Puja", "Satyanarayan Katha"], trustScore: 96 },
  { id: "2", name: "Pandit Venkatesh Iyer", rating: 4.8, distance: "4.1 km", specialties: ["Lakshmi Puja", "Wedding Ceremony"], trustScore: 94 },
  { id: "3", name: "Pandit Amit Patel", rating: 4.9, distance: "1.8 km", specialties: ["Ganesh Puja", "Mundan Ceremony"], trustScore: 97 },
]

function futureMuhurtha() {
  const specs = [
    { days: 2, time: "06:30 AM - 08:30 AM", nakshatra: "Hasta", quality: "Excellent" },
    { days: 5, time: "07:00 AM - 09:00 AM", nakshatra: "Chitra", quality: "Very Good" },
    { days: 8, time: "06:45 AM - 08:45 AM", nakshatra: "Swati", quality: "Good" },
    { days: 11, time: "07:15 AM - 09:15 AM", nakshatra: "Vishakha", quality: "Excellent" },
  ]
  return specs.map((sp) => {
    const d = new Date(); d.setDate(d.getDate() + sp.days)
    return { date: d.toISOString().slice(0, 10), time: sp.time, nakshatra: sp.nakshatra, quality: sp.quality }
  })
}
const mockMuhurtha = futureMuhurtha()

const mockAddons = [
  { id: "homam", name: "Homam (Fire Ritual)", description: "Traditional fire ceremony with Vedic mantras", price: 3500, duration: "+1 hour" },
  { id: "video", name: "Video Recording", description: "Full ceremony recording with highlights", price: 1500, duration: "Included" },
  { id: "early-delivery", name: "Early Samagri Delivery", description: "Materials delivered 24 hours before ceremony", price: 500, duration: "24 hrs prior" },
  { id: "yantra", name: "Energized Yantra", description: "Custom yantra for home/office prosperity", price: 4500, duration: "Included" },
]

export function BookingClient({ initialData }: BookingClientProps) {
  const router = useRouter()
  const { user } = useAuth()
  const [step, setStep] = React.useState(1)
  const [formData, setFormData] = React.useState({
    serviceId: initialData?.serviceId || "",
    pujariId: initialData?.pujariId || "",
    bookingType: "blitz" as "blitz" | "scheduled",
    selectedDate: initialData?.selectedDate || "",
    selectedMuhurtha: initialData?.selectedMuhurtha || "",
    selectedTimeSlot: "",
    selectedAddons: [] as string[],
    name: "",
    phone: "",
    email: "",
    address: "",
    city: initialData?.city || "",
    pincode: "",
    landmarks: "",
    specialInstructions: "",
    paymentMethod: "upi" as "upi" | "card" | "netbanking" | "wallet",
  })
  const [isLoading, setIsLoading] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  // Real services from DB (fallback to static catalog only if API empty/unreachable)
  type ServiceOpt = { id: string; dbId?: string; name: string; duration: string; price: number; popular?: boolean }
  const [serviceOpts, setServiceOpts] = React.useState<ServiceOpt[]>(mockServices.map((x) => ({ ...x })))
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/services", { cache: "no-store" })
      .then(async (r) => r.json())
      .then((data: { services?: Array<{ id: string; slug: string; name: string; durationMin?: number; basePrice?: number; popular?: boolean }> }) => {
        if (cancelled || !Array.isArray(data.services) || data.services.length === 0) return
        setServiceOpts(data.services.map((x) => ({
          id: x.slug, dbId: x.id, name: x.name,
          duration: x.durationMin ? Math.round(x.durationMin / 60) + " hrs" : "90 min",
          price: Number(x.basePrice || 0), popular: Boolean(x.popular),
        })))
      })
      .catch(() => null)
    return () => { cancelled = true }
  }, [])

  // Prefill contact from signed-in user
  React.useEffect(() => {
    if (!user) return
    queueMicrotask(() => {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        phone: prev.phone || user.phone || "",
        email: prev.email || user.email || "",
      }))
    })
  }, [user])

  const selectedService = serviceOpts.find(s => s.id === formData.serviceId)

  // Real pujaris from DB availability endpoint; fallback to matching registry pool
  type RealPujari = { id: string; name: string; rating: number; distance: string; specialties: string[]; trustScore: number }
  const [realPujaris, setRealPujaris] = React.useState<RealPujari[] | null>(null)
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/availability", { cache: "no-store", credentials: "include" })
      .then(async (r) => r.json())
      .then((data: { availability?: Array<{ id: string; name?: string; ratingAvg?: number; trustScore?: number; city?: string | null; services?: string[]; acceptingBookings?: boolean; isOnline?: boolean }> }) => {
        if (cancelled) return
        const rows = (data.availability || []).filter((p) => p.acceptingBookings !== false)
        if (rows.length > 0) {
          setRealPujaris(rows.map((p) => ({
            id: p.id, name: p.name || "Pujari", rating: Number(p.ratingAvg || 0) || 4.8,
            distance: p.city || "Nearby", specialties: p.services || [], trustScore: Number(p.trustScore || 90),
          })))
        } else setRealPujaris([])
      })
      .catch(() => { if (!cancelled) setRealPujaris([]) })
    return () => { cancelled = true }
  }, [])

  const availabilityVersion = React.useSyncExternalStore(
    subscribeAvailability,
    getAvailabilitySnapshot,
    getServerAvailabilitySnapshot
  )
  const mounted = React.useSyncExternalStore(subscribeNoop, getMounted, getServerMounted)
  const availablePujaris = React.useMemo(() => {
    if (!mounted) return null
    void availabilityVersion
    if (realPujaris && realPujaris.length > 0) {
      return realPujaris.filter((p) => !selectedService?.name || p.specialties.length === 0 || p.specialties.includes(selectedService.name))
    }
    if (realPujaris !== null && realPujaris.length === 0) {
      // DB returned none yet: fall back to registry pool so booking remains possible
      return matchAvailablePujaris(selectedService?.name)
    }
    return matchAvailablePujaris(selectedService?.name)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, availabilityVersion, selectedService?.name, realPujaris])

  const addonTotal = mockAddons
    .filter(a => formData.selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0)

  const servicePrice = selectedService?.price || 0
  const totalPrice = servicePrice + addonTotal

  const { createBooking } = useBookingsStore()

  const handleChange = (field: string, value: string | string[] | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setSubmitError(null)
  }

  const toggleAddon = (addonId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedAddons: prev.selectedAddons.includes(addonId)
        ? prev.selectedAddons.filter(a => a !== addonId)
        : [...prev.selectedAddons, addonId]
    }))
  }

  const nextStep = () => {
    if (step === 1) {
      if (!formData.serviceId) { setSubmitError("Please select a ceremony/service to continue."); return }
      if (formData.bookingType === "scheduled" && !formData.selectedDate) {
        setSubmitError("Please select a date (Muhurtha or Calendar) for scheduled booking."); return
      }
      if (formData.bookingType === "blitz" && availablePujaris !== null && availablePujaris.length === 0) {
        setSubmitError(NO_PUJARI_MESSAGE + " Try Scheduled Booking instead."); return
      }
      if (formData.bookingType === "blitz" && !formData.pujariId) {
        setSubmitError("Please select an available pujari for Blitz mode, or switch to Scheduled Booking."); return
      }
    }
    if (step === 2) {
      const missing: string[] = []
      if (!formData.name.trim()) missing.push("full name")
      if (!formData.phone.trim()) missing.push("phone number")
      if (!formData.address.trim()) missing.push("full address")
      if (!formData.city.trim()) missing.push("city")
      if (!formData.pincode.trim()) missing.push("pincode")
      if (missing.length > 0) { setSubmitError("Please enter: " + missing.join(", ") + "."); return }
    }
    setSubmitError(null)
    setStep(prev => Math.min(prev + 1, 3))
  }

  const prevStep = () => setStep(prev => Math.max(prev - 1, 1))

  const handleSubmit = async () => {
    if (!selectedService) { setSubmitError("Please select a ceremony/service."); setStep(1); return }
    if (formData.bookingType === "blitz" && availablePujaris !== null && availablePujaris.length === 0) {
      setSubmitError(NO_PUJARI_MESSAGE); return
    }
    if (formData.bookingType === "blitz" && !formData.pujariId) {
      setSubmitError("Please select an available pujari for Blitz mode."); setStep(1); return
    }
    setSubmitError(null)
    setIsLoading(true)
    const todayIso = new Date().toISOString().slice(0, 10)
    const bookingDate = formData.bookingType === "blitz" ? (formData.selectedDate || todayIso) : (formData.selectedDate || todayIso)
    const bookingTime = formData.selectedTimeSlot || (formData.selectedMuhurtha ? formData.selectedMuhurtha.split("-")[0].trim() : undefined)
    const chosen = (availablePujaris || []).find((p) => p.id === formData.pujariId) || mockPujaris.find((p) => p.id === formData.pujariId)
    const isRealPujariId = Boolean(formData.pujariId) && !/^\d+$/.test(formData.pujariId)
    const booking = createBooking({
      ceremony: selectedService.name,
      date: bookingDate,
      time: bookingTime,
      pujari: chosen?.name || "Verified Pujari",
      pujariId: isRealPujariId ? formData.pujariId : "",
      customerName: formData.name.trim() || user?.name || "Devotee",
      customerId: user?.id,
      serviceId: selectedService.dbId || selectedService.id,
      amount: totalPrice,
      location: [formData.address.trim(), formData.city.trim(), formData.pincode.trim()].filter(Boolean).join(", "),
    })
    // Payment: attempt Razorpay for card/UPI. If not configured/cancelled, booking
    // stays created with PENDING payment and the user can pay later.
    let paymentNote: string | null = null
    if (formData.paymentMethod === "card" || formData.paymentMethod === "upi") {
      try {
        await startRazorpayCheckout({ amount: totalPrice, name: formData.name.trim() || user?.name || "Customer", email: formData.email.trim() || user?.email, phone: formData.phone.trim() || user?.phone, description: selectedService.name, bookingId: booking.id })
      } catch (e) {
        paymentNote = e instanceof Error ? e.message : "Payment could not be completed"
      }
    } else if (formData.paymentMethod === "wallet") {
      paymentNote = "Wallet payment will be adjusted from your PujaQuick wallet balance."
    }
    setIsLoading(false)
    if (paymentNote && paymentNote !== "Wallet payment will be adjusted from your PujaQuick wallet balance.") {
      setSubmitError("Booking placed. Payment not completed (" + paymentNote + "). You can complete payment later from your bookings.")
      setTimeout(() => router.push("/dashboard/bookings?booked=1"), 2500)
      return
    }
    router.push("/dashboard/bookings?booked=1")
  }

  const steps = [
    { number: 1, title: "Ceremony", desc: "Service, Date & Pujari" },
    { number: 2, title: "Details", desc: "Address & Contact Info" },
    { number: 3, title: "Payment", desc: "Secure Checkout" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Progress Header */}
      <div className="sticky top-0 z-40 bg-background/95 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-heading text-xl font-bold">Book Ceremony</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Step {step} of 3</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {steps.map((s, i) => (
              <React.Fragment key={s.number}>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                    step >= s.number ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    {step > s.number ? <CheckCircle className="size-5" /> : s.number}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className={cn("font-medium text-sm", step >= s.number ? "text-foreground" : "text-muted-foreground")}>
                      {s.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <div className={cn("flex-1 h-1 mx-2 rounded-full", step > s.number ? "bg-primary" : "bg-muted")} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {submitError && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
            <AlertCircle className="size-4 mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: step > 1 ? 30 : -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-8"
        >
          {/* Step 1: Ceremony Selection */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <h2 className="font-heading text-2xl font-bold mb-2">Select Your Ceremony</h2>
                <p className="text-muted-foreground">Choose the service you want to book</p>
              </div>

              {/* Service Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {serviceOpts.map((service) => (
                  <motion.button
                    key={service.id}
                    onClick={() => handleChange("serviceId", service.id)}
                    className={cn(
                      "relative p-5 rounded-2xl border-2 text-left transition-all duration-200 text-left",
                      formData.serviceId === service.id
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "glass border-border hover:border-primary/30 hover:bg-card"
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {service.popular && (
                      <Badge className="absolute -top-2 -right-2 bg-warning text-white font-semibold px-2 py-0.5">
                        Popular
                      </Badge>
                    )}
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Sparkles className="size-6 text-primary" />
                    </div>
                    <h4 className="font-heading text-lg font-semibold text-foreground mb-1">{service.name}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{service.duration}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="font-heading text-xl font-bold text-primary">₹{service.price.toLocaleString("en-IN")}</span>
                      {formData.serviceId === service.id && (
                        <CheckCircle className="size-5 text-primary" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Booking Type */}
              <div>
                <h3 className="font-heading text-lg font-semibold mb-4">Booking Mode</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <motion.button
                    onClick={() => handleChange("bookingType", "blitz")}
                    className={cn(
                      "relative p-5 rounded-2xl border-2 transition-all duration-200 text-left",
                      formData.bookingType === "blitz"
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "glass border-border hover:border-primary/30 hover:bg-card"
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-warning flex items-center justify-center mb-4">
                      <Zap className="size-6 text-white" />
                    </div>
                    <h4 className="font-heading text-lg font-semibold text-foreground mb-1">Blitz Mode (3 Hours)</h4>
                    <p className="text-sm text-muted-foreground mb-2">Get a Pujari within 3 hours</p>
                    <div className="flex items-center gap-2 text-sm text-warning">
                      <Flame className="size-4" />
                      <span className="font-semibold">Instant Match</span>
                    </div>
                    {formData.bookingType === "blitz" && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <CheckCircle className="size-4" />
                      </div>
                    )}
                  </motion.button>

                  <motion.button
                    onClick={() => handleChange("bookingType", "scheduled")}
                    className={cn(
                      "relative p-5 rounded-2xl border-2 transition-all duration-200 text-left",
                      formData.bookingType === "scheduled"
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "glass border-border hover:border-primary/30 hover:bg-card"
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <CalendarIcon className="size-6 text-primary" />
                    </div>
                    <h4 className="font-heading text-lg font-semibold text-foreground mb-1">Scheduled Booking</h4>
                    <p className="text-sm text-muted-foreground mb-2">Pick your preferred date & time</p>
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <CalendarIcon className="size-4" />
                      <span className="font-semibold">Advance Planning</span>
                    </div>
                    {formData.bookingType === "scheduled" && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <CheckCircle className="size-4" />
                      </div>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Date & Muhurtha Selection */}
              {formData.bookingType === "scheduled" && (
                <div>
                  <h3 className="font-heading text-lg font-semibold mb-4">Select Auspicious Date</h3>
                  <Tabs defaultValue="muhurtha" className="w-full">
                    <TabsList className="glass w-full justify-center gap-1 p-1 rounded-xl border border-border">
                      <TabsTrigger value="muhurtha" className="px-4 py-2 text-sm">
                        <CalendarIcon className="size-4 mr-2" />
                        Muhurtha Dates
                      </TabsTrigger>
                      <TabsTrigger value="calendar" className="px-4 py-2 text-sm">
                        <CalendarIcon className="size-4 mr-2" />
                        Calendar View
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="muhurtha" className="mt-4">
                      <div className="space-y-3">
                        {mockMuhurtha.map((m, index) => (
                          <motion.button
                            key={m.date}
                            onClick={() => {
                              handleChange("selectedDate", m.date)
                              handleChange("selectedMuhurtha", m.time)
                            }}
                            className={cn(
                                "w-full p-4 rounded-2xl border-2 text-left transition-all duration-200",
                                formData.selectedDate === m.date && formData.selectedMuhurtha === m.time
                                  ? "border-primary bg-primary/5 shadow-sm"
                                  : "glass border-border hover:border-primary/30 hover:bg-card"
                              )}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05, duration: 0.4 }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                                  <CalendarIcon className="size-6 text-primary" />
                                </div>
                                <div>
                                  <p className="font-heading text-lg font-semibold text-foreground">{format(new Date(m.date), "EEEE, MMMM d, yyyy")}</p>
                                  <p className="text-sm text-muted-foreground">{m.time}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <Badge variant={m.quality === "Excellent" ? "secondary" : "outline"} className="gap-1">
                                  <Star className="size-3" />
                                  {m.quality}
                                </Badge>
                                <Badge variant="outline" className="gap-1">
                                  <Sparkles className="size-3" />
                                  {m.nakshatra}
                                </Badge>
                                {formData.selectedDate === m.date && formData.selectedMuhurtha === m.time && (
                                  <CheckCircle className="size-5 text-primary" />
                                )}
                              </div>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="calendar" className="mt-4">
                      <Calendar
                        mode="single"
                        selected={formData.selectedDate ? new Date(formData.selectedDate) : undefined}
                        onSelect={date => date && handleChange("selectedDate", format(date, "yyyy-MM-dd"))}
                        disabled={date => date < new Date()}
                        className="w-full"
                      />
                    </TabsContent>
                  </Tabs>
                </div>
              )}

              {/* Time Slots */}
              {formData.bookingType === "scheduled" && formData.selectedDate && formData.selectedMuhurtha && (
                <div>
                  <h3 className="font-heading text-lg font-semibold mb-4">Select Time Slot</h3>
                  <div className="flex flex-wrap gap-2">
                    {["09:00 AM", "11:00 AM", "02:00 PM", "04:00 PM", "06:00 PM"].map((slot) => (
                      <motion.button
                        key={slot}
                        onClick={() => handleChange("selectedTimeSlot", slot)}
                        className={cn(
                          "px-4 py-2 rounded-xl border-2 transition-all duration-200",
                          formData.selectedTimeSlot === slot
                            ? "border-primary bg-primary/5 text-primary"
                            : "glass border-border hover:border-primary/30 hover:bg-card"
                        )}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        {slot}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pujari Selection (for Blitz Mode) */}
              {formData.bookingType === "blitz" && (
                <div>
                  <h3 className="font-heading text-lg font-semibold mb-1">Available Pujaris (Blitz Mode)</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Online, verified, active pujaris who offer this ceremony.
                  </p>
                  {availablePujaris === null ? (
                    <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
                      Checking pujari availability...
                    </div>
                  ) : availablePujaris.length === 0 ? (
                    <div className="rounded-2xl border border-warning/30 bg-warning/5 p-6 text-center">
                      <AlertCircle className="size-6 text-warning mx-auto mb-2" />
                      <p className="font-semibold text-foreground">{NO_PUJARI_MESSAGE}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Try a scheduled booking, or check back once a pujari goes online.
                      </p>
                    </div>
                  ) : (
                  <div className="space-y-3">
                    {availablePujaris.map((p, index) => (
                      <motion.button
                        key={p.id}
                        onClick={() => handleChange("pujariId", p.id)}
                        className={cn(
                          "w-full p-4 rounded-2xl border-2 text-left transition-all duration-200",
                          formData.pujariId === p.id
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "glass border-border hover:border-primary/30 hover:bg-card"
                        )}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.4 }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <User className="size-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-heading text-lg font-semibold text-foreground">{p.name}</h4>
                              <Badge variant="secondary" className="gap-1 text-xs">
                                <Shield className="size-3" />
                                {p.trustScore}%
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{p.distance} • {p.specialties.join(", ")}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Star className="size-4 fill-warning text-warning" />
                            <span className="font-bold">{p.rating}</span>
                          </div>
                          {formData.pujariId === p.id && (
                            <CheckCircle className="size-5 text-primary ml-4" />
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  )}
                </div>
              )}

              {/* Add-ons */}
              <div>
                <h3 className="font-heading text-lg font-semibold mb-4">Add-ons</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {mockAddons.map((addon) => (
                    <motion.label
                      key={addon.id}
                      className={cn(
                        "relative p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200",
                        formData.selectedAddons.includes(addon.id)
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "glass border-border hover:border-primary/30 hover:bg-card"
                      )}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <input
                        type="checkbox"
                        checked={formData.selectedAddons.includes(addon.id)}
                        onChange={(e) => e.target.checked ? toggleAddon(addon.id) : handleChange("selectedAddons", formData.selectedAddons.filter(a => a !== addon.id))}
                        className="sr-only"
                      />
                      <div className="flex items-start gap-4">
                        <div className="w-5 h-5 rounded border-2 border-primary/30 flex items-center justify-center mt-0.5 transition-all">
                          {formData.selectedAddons.includes(addon.id) && (
                            <CheckCircle className="size-3.5 text-primary" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground mb-1">{addon.name}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{addon.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{addon.duration}</span>
                            <span className="font-heading text-lg font-bold text-primary">₹{addon.price.toLocaleString("en-IN")}</span>
                          </div>
                        </div>
                      </div>
                    </motion.label>
                  ))}
                </div>

                {formData.selectedAddons.length > 0 && (
                  <motion.div
                    className="mt-4 p-4 glass-strong rounded-2xl border border-primary/30"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <h4 className="font-heading font-semibold mb-2">Selected Add-ons ({formData.selectedAddons.length})</h4>
                    <div className="space-y-2 mb-3">
                      {mockAddons.filter(a => formData.selectedAddons.includes(a.id)).map((addon) => (
                        <div key={addon.id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{addon.name}</span>
                          <span className="font-medium">₹{addon.price.toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-border text-lg font-bold">
                      <span>Add-on Total</span>
                      <span className="text-primary">₹{addonTotal.toLocaleString("en-IN")}</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Address & Contact */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <h2 className="font-heading text-2xl font-bold mb-2">Your Details</h2>
                <p className="text-muted-foreground">Where should the Pujari come?</p>
              </div>

              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="size-5 text-primary" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name" className="block text-sm font-medium mb-1">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="block text-sm font-medium mb-1">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email" className="block text-sm font-medium mb-1">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="size-5 text-primary" />
                    Ceremony Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  <div>
                    <Label htmlFor="address" className="block text-sm font-medium mb-1">Full Address</Label>
                    <Input
                      id="address"
                      placeholder="House/Flat No., Building, Street, Area"
                      value={formData.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                                        <div>
                      <Label htmlFor="city" className="block text-sm font-medium mb-1">City</Label>
                      <select
                        id="city"
                        className="w-full h-10 px-3 rounded-xl glass border border-border bg-background text-sm"
                        value={formData.city}
                        onChange={(e) => handleChange("city", e.target.value)}
                        required
                      >
                        <option value="">Select city</option>
                        {SERVICE_CITIES.map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                        {formData.city && !SERVICE_CITIES.includes(formData.city as (typeof SERVICE_CITIES)[number]) && (
                          <option value={formData.city}>{formData.city}</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="pincode" className="block text-sm font-medium mb-1">Pincode</Label>
                      <Input
                        id="pincode"
                        placeholder="400001"
                        value={formData.pincode}
                        onChange={(e) => handleChange("pincode", e.target.value)}
                        required
                        maxLength={6}
                      />
                    </div>
                    <div>
                      <Label htmlFor="landmarks" className="block text-sm font-medium mb-1">Landmark (Optional)</Label>
                      <Input
                        id="landmarks"
                        placeholder="Nearby landmark for easy location"
                        value={formData.landmarks}
                        onChange={(e) => handleChange("landmarks", e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="specialInstructions" className="block text-sm font-medium mb-1">Special Instructions</Label>
                    <textarea
                      id="specialInstructions"
                      placeholder="Floor number, parking info, gate code, etc."
                      value={formData.specialInstructions}
                      onChange={(e) => handleChange("specialInstructions", e.target.value)}
                      className="glass-input min-h-[80px] w-full rounded-xl border border-border bg-transparent px-4 py-3 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Order Summary */}
              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="size-5 text-primary" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Sparkles className="size-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{selectedService?.name || "Select a service"}</p>
                        <p className="text-sm text-muted-foreground">{selectedService?.duration}</p>
                      </div>
                    </div>
                    <span className="font-heading text-lg font-bold text-primary">
                      ₹{servicePrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {formData.selectedAddons.length > 0 && (
                    <div className="space-y-2">
                      {mockAddons.filter(a => formData.selectedAddons.includes(a.id)).map((addon) => (
                        <div key={addon.id} className="flex items-center justify-between text-sm py-2">
                          <div className="flex items-center gap-2">
                            <Package className="size-4 text-muted-foreground" />
                            <span className="text-muted-foreground">{addon.name}</span>
                          </div>
                          <span className="font-medium">₹{addon.price.toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-border text-lg font-bold">
                    <span>Total Amount</span>
                    <span className="text-primary">₹{totalPrice.toLocaleString("en-IN")}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="space-y-8">
              <div>
                <h2 className="font-heading text-2xl font-bold mb-2">Payment</h2>
                <p className="text-muted-foreground">Complete your booking with secure payment</p>
              </div>

              <Card variant="glass-strong" className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="font-heading text-3xl font-bold text-primary">₹{totalPrice.toLocaleString("en-IN")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Service + Add-ons</p>
                    <p className="font-semibold text-foreground">{selectedService?.name || "Ceremony"}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { id: "upi", label: "UPI / QR Code", desc: "Google Pay, PhonePe, Paytm, BHIM", icon: Smartphone },
                    { id: "card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay", icon: CreditCard },
                    { id: "netbanking", label: "Net Banking", desc: "All major banks supported", icon: Banknote },
                    { id: "wallet", label: "PujaQuick Wallet", desc: "Use wallet balance for instant payment", icon: User },
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={cn(
                        "relative p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-4",
                        formData.paymentMethod === method.id
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "glass border-border hover:border-primary/30 hover:bg-card"
                      )}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={formData.paymentMethod === method.id}
                        onChange={() => handleChange("paymentMethod", method.id)}
                        className="sr-only"
                      />
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <method.icon className="size-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{method.label}</p>
                        <p className="text-sm text-muted-foreground">{method.desc}</p>
                      </div>
                      {formData.paymentMethod === method.id && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                          <CheckCircle className="size-4" />
                        </div>
                      )}
                    </label>
                  ))}
                </div>

                <Button
                  className="w-full mt-6 gap-2 shadow-sm text-lg py-4"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Flame className="size-5" />
                      Pay ₹{totalPrice.toLocaleString("en-IN")} & Confirm Booking
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground mt-4">
                  By proceeding, you agree to our <a href="/terms" className="text-primary hover:underline">Terms of Service</a> and <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>. Secure payment powered by Razorpay.
                </p>
              </Card>
            </div>
          )}
        </motion.div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-border">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={step === 1}
            className="gap-2"
          >
            <ChevronLeft className="size-4" />
            Back
          </Button>
          {step < 3 ? (
            <Button
              className="gap-2 shadow-sm"
              onClick={nextStep}
              disabled={isLoading}
            >
              Continue
              <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button
              className="gap-2 shadow-sm"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Complete Booking"}
              <ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

