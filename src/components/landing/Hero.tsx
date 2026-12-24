"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Sparkles, ShieldCheck, CalendarCheck, Flame } from "lucide-react"
import { SERVICE_CITIES } from "@/lib/locations"

const cities = [...SERVICE_CITIES]

/** Reference trust pillars — hero bottom card */
const trustPillars = [
  { icon: ShieldCheck, label: "Verified Pujaris", desc: "Background checked" },
  { icon: Flame, label: "All Pooja Services", desc: "100+ ceremonies" },
  { icon: CalendarCheck, label: "Easy Booking", desc: "Real-time confirmation" },
  { icon: Sparkles, label: "Secure & Trusted", desc: "Your data is safe" },
]

export function Hero() {
  const router = useRouter()
  const [location, setLocation] = React.useState("")

  // Prefill from the header's saved city (same localStorage key)
  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("pujaquick_city")
      // Deferred: setState must not run synchronously inside the effect
      if (saved) queueMicrotask(() => setLocation(saved))
    } catch { /* storage unavailable */ }
  }, [])

  const handleLocationChange = (value: string | null) => {
    if (value) setLocation(value)
  }

  /** Reference primary action — explore verified pujaris */
  const handleSearch = () => {
    const params = new URLSearchParams()
    if (location) params.set("city", location)
    router.push(`/search?${params.toString()}`)
  }

  return (
    <section className="relative flex min-h-[620px] items-center overflow-hidden lg:min-h-[700px]">
      {/* Approved sunset sky — colours sampled from the temple photo so both blend */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,#E8A173_0%,#F5AE7E_38%,#F7C7A6_72%,#F5D7BA_100%)]"
      />
      {/* Golden sun glow continuing out from behind the temple */}
      <div
        aria-hidden="true"
        className="absolute right-[50%] top-[44%] size-[420px] -translate-y-1/2 translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,229,175,0.85),rgba(255,229,175,0))]"
      />
      {/* Approved temple photo — exact gopuram, sunset sky and brass bells on the right */}
      <Image
        src="/temple-hero.jpg"
        alt=""
        width={789}
        height={780}
        priority
        sizes="(max-width: 640px) 100vw, 760px"
        className="absolute bottom-0 right-0 h-full w-auto max-w-none object-cover object-bottom [mask-image:linear-gradient(to_right,transparent_0%,black_15%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_15%)]"
      />
      {/* Readability: deep-olive vignette on the left + bottom blend into the cream page */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#25351F]/70 via-[#25351F]/24 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#FFF8F0]/70 via-transparent to-[#25351F]/15"
      />
      {/* Extra mobile scrim so white copy stays readable over the temple */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#25351F]/35 lg:bg-transparent"
      />

      <div className="relative z-10 w-full min-w-0 max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl xl:max-w-[640px]">
          {/* Badge */}
          <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-[#D4A853]/45 bg-[#FFF8F0]/88 px-4 py-2 shadow-[0_10px_24px_-16px_rgba(41,37,36,0.6)] backdrop-blur-sm">
            <span aria-hidden="true" className="size-2 shrink-0 animate-pulse rounded-full bg-success" />
            <span className="text-[13px] font-semibold text-[#303D25]">
              India&apos;s Trusted Pooja Service Platform
            </span>
          </div>

          {/* Headline — matches reference copy */}
          <h1 className="mt-5 font-heading text-[34px] font-semibold leading-[1.08] tracking-tight text-[#FFF8F0] [text-shadow:0_2px_26px_rgba(37,53,31,0.55)] min-[420px]:text-[40px] sm:text-5xl lg:text-[56px]">
            Book Verified Pujaris for All Your Sacred Ceremonies
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#FFF8F0]/92 [text-shadow:0_1px_14px_rgba(37,53,31,0.6)] sm:text-lg">
            From Griha Pravesh to Wedding Poojas, find experienced and verified pujaris near you.
          </p>

          {/* Search pill — reference layout: city input + terracotta Find Pujaris */}
          <div className="mt-7 max-w-[540px] rounded-[1.5rem] border border-white/70 bg-[#FFFDF8]/95 p-2 shadow-[0_28px_60px_-30px_rgba(41,37,36,0.7)] backdrop-blur-sm sm:rounded-full">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2">
                <MapPin className="size-4 shrink-0 text-[#C97858]" aria-hidden="true" />
                <Select value={location} onValueChange={handleLocationChange}>
                  <SelectTrigger
                    aria-label="City"
                    className="h-11 w-full min-w-0 flex-1 rounded-xl border-0 bg-transparent px-1 text-[14px] font-medium text-[#292524] shadow-none hover:bg-transparent focus:ring-0 focus-visible:ring-0 sm:rounded-full"
                  >
                    <SelectValue placeholder="Enter city or location" />
                  </SelectTrigger>
                  <SelectContent className="border-border">
                    {cities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleSearch}
                className="btn-terracotta h-11 shrink-0 gap-2 rounded-full px-6 text-sm font-semibold"
              >
                <Sparkles className="size-4" />
                Find Pujaris
              </Button>
            </div>
          </div>

          {/* Reference trust card */}
          <div className="mt-7 max-w-3xl rounded-[1.5rem] border border-white/80 bg-[#FFFDF8]/94 p-4 shadow-[0_30px_64px_-34px_rgba(41,37,36,0.68)] backdrop-blur-sm sm:p-5">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {trustPillars.map((t) => (
                <div key={t.label} className="flex items-center gap-3 md:flex-col md:items-start md:gap-2">
                  <span className="icon-chip icon-chip-gold size-10 shrink-0 rounded-xl">
                    <t.icon className="size-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#292524]">{t.label}</p>
                    <p className="truncate text-[11.5px] text-[#74665C]">{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
