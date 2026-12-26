"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { getImageProps } from "next/image"
import { preload } from "react-dom"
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

const HERO_ART = {
  mobile: { src: "/hero-temple-sunset-mobile.jpg", width: 1170, height: 2080 },
  tablet: { src: "/hero-temple-sunset-tablet.jpg", width: 1800, height: 1680 },
  desktop: { src: "/hero-temple-sunset-4k.jpg", width: 3840, height: 2160 },
  wide: { src: "/hero-temple-sunset-wide.jpg", width: 3840, height: 1600 },
} as const

const HERO_MEDIA = {
  mobile: "(max-width: 639px)",
  tablet: "(min-width: 640px) and (max-width: 1023px)",
  desktop: "(min-width: 1024px) and (max-width: 1535px)",
  wide: "(min-width: 1536px)",
} as const

/** Art-directed responsive hero sources served through Next's image optimizer. */
function getHeroArt() {
  const common = { alt: "", sizes: "100vw" }
  const { props: { srcSet: mobileSrcSet, src: mobileSrc } } = getImageProps({ ...common, ...HERO_ART.mobile })
  const { props: { srcSet: tabletSrcSet, src: tabletSrc } } = getImageProps({ ...common, ...HERO_ART.tablet })
  const { props: { srcSet: wideSrcSet, src: wideSrc } } = getImageProps({ ...common, ...HERO_ART.wide })
  const { props: { srcSet: desktopSrcSet, ...desktopImgProps } } = getImageProps({ ...common, ...HERO_ART.desktop })

  // React hoists these into the document head even while the page shell streams,
  // so the browser starts fetching only the art that matches its viewport.
  const preloadOptions = { as: "image" as const, imageSizes: "100vw", fetchPriority: "high" as const }
  preload(mobileSrc, { ...preloadOptions, imageSrcSet: mobileSrcSet, media: HERO_MEDIA.mobile })
  preload(tabletSrc, { ...preloadOptions, imageSrcSet: tabletSrcSet, media: HERO_MEDIA.tablet })
  preload(desktopImgProps.src, { ...preloadOptions, imageSrcSet: desktopSrcSet, media: HERO_MEDIA.desktop })
  preload(wideSrc, { ...preloadOptions, imageSrcSet: wideSrcSet, media: HERO_MEDIA.wide })

  // The fallback <img> keeps the desktop srcSet so 1024–1535px viewports (and
  // browsers without <picture> support) still pick a width-appropriate file.
  return { mobileSrcSet, tabletSrcSet, wideSrcSet, desktopSrcSet, desktopImgProps: { ...desktopImgProps, srcSet: desktopSrcSet } }
}

export function Hero() {
  const router = useRouter()
  const [location, setLocation] = React.useState("")
  const art = getHeroArt()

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
    <section className="relative flex min-h-[640px] items-center overflow-hidden bg-[#1E2B19] sm:min-h-[700px] lg:min-h-[720px] 2xl:min-h-[780px]">
      {/* Art-directed Brihadeeswarar temple at golden sunset (Pexels-licensed composite) */}
      <picture>
        <source media={HERO_MEDIA.mobile} srcSet={art.mobileSrcSet} sizes="100vw" width={HERO_ART.mobile.width} height={HERO_ART.mobile.height} />
        <source media={HERO_MEDIA.tablet} srcSet={art.tabletSrcSet} sizes="100vw" width={HERO_ART.tablet.width} height={HERO_ART.tablet.height} />
        <source media={HERO_MEDIA.wide} srcSet={art.wideSrcSet} sizes="100vw" width={HERO_ART.wide.width} height={HERO_ART.wide.height} />
        <img
          {...art.desktopImgProps}
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center lg:object-[72%_50%]"
        />
      </picture>

      {/* Mobile scrim — deep olive wash keeps copy and cards crisp while the top edge glows */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,33,18,0.20)_0%,rgba(22,33,18,0.35)_7%,rgba(22,33,18,0.58)_14%,rgba(22,33,18,0.56)_31%,rgba(22,33,18,0.46)_42%,rgba(22,33,18,0.22)_50%,rgba(22,33,18,0.08)_62%,rgba(21,32,17,0.14)_74%,rgba(20,30,16,0.38)_90%,rgba(18,28,14,0.70)_100%)] sm:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,33,18,0.28)_0%,rgba(22,33,18,0.10)_60%,rgba(22,33,18,0.12)_100%)] sm:hidden"
      />

      {/* Tablet scrim — keeps copy readable on the left while the right half of the art stays luminous */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(22,33,18,0.22)_0%,rgba(22,33,18,0.08)_22%,rgba(22,33,18,0.04)_52%,rgba(22,33,18,0.14)_80%,rgba(19,29,15,0.55)_100%)] sm:block lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(22,33,18,0.88)_0%,rgba(22,33,18,0.80)_26%,rgba(22,33,18,0.62)_45%,rgba(22,33,18,0.36)_60%,rgba(22,33,18,0.16)_72%,rgba(22,33,18,0.04)_83%,rgba(22,33,18,0)_92%)] sm:block lg:hidden"
      />

      {/* Desktop scrim — deep-olive vignette under the copy only; tower, sun and bells stay luminous */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(22,33,18,0.94)_0%,rgba(24,36,19,0.88)_20%,rgba(25,38,20,0.74)_36%,rgba(26,40,21,0.52)_50%,rgba(26,40,21,0.24)_62%,rgba(26,40,21,0.06)_72%,rgba(26,40,21,0)_80%)] lg:block xl:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(22,33,18,0.94)_0%,rgba(24,36,19,0.88)_17%,rgba(25,38,20,0.74)_28%,rgba(26,40,21,0.50)_38%,rgba(26,40,21,0.28)_46%,rgba(26,40,21,0.12)_53%,rgba(26,40,21,0.03)_60%,rgba(26,40,21,0)_68%)] xl:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 hidden h-32 bg-gradient-to-b from-[#182512]/38 to-transparent lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 hidden h-36 bg-gradient-to-t from-[#15200F]/55 via-[#15200F]/12 to-transparent lg:block"
      />

      <div className="relative z-10 w-full min-w-0 max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-[560px] md:max-w-[600px] lg:max-w-2xl xl:max-w-[640px]">
          {/* Badge */}
          <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-[#D4A853]/45 bg-[#FFF8F0]/92 px-4 py-2 shadow-[0_10px_24px_-16px_rgba(20,30,15,0.7)]">
            <span aria-hidden="true" className="size-2 shrink-0 animate-pulse rounded-full bg-success" />
            <span className="text-[13px] font-semibold text-[#303D25]">
              India&apos;s Trusted Pooja Service Platform
            </span>
          </div>

          {/* Headline — matches reference copy */}
          <h1 className="mt-5 font-heading text-[34px] font-semibold leading-[1.08] tracking-tight text-[#FFF8F0] [text-shadow:0_2px_28px_rgba(18,28,14,0.65)] min-[420px]:text-[40px] sm:text-5xl lg:text-[56px]">
            Book Verified Pujaris for All Your Sacred Ceremonies
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#FFF8F0]/95 [text-shadow:0_1px_16px_rgba(18,28,14,0.7)] sm:text-lg">
            From Griha Pravesh to Wedding Poojas, find experienced and verified pujaris near you.
          </p>

          {/* Search pill — reference layout: city input + terracotta Find Pujaris */}
          <div className="hero-search-panel mt-7 max-w-[540px] rounded-[1.5rem] border border-white/70 bg-[#FFFDF8]/96 p-2 shadow-[0_28px_60px_-30px_rgba(20,30,15,0.8)] sm:rounded-full">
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
          <div className="mt-7 max-w-3xl rounded-[1.5rem] border border-white/80 bg-[#FFFDF8]/95 p-4 shadow-[0_30px_64px_-34px_rgba(20,30,15,0.8)] sm:p-5">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
              {trustPillars.map((t) => (
                <div key={t.label} className="flex min-w-0 flex-col items-start gap-2">
                  <span className="icon-chip icon-chip-gold size-10 shrink-0 rounded-xl">
                    <t.icon className="size-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold leading-tight text-[#292524]">{t.label}</p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#74665C]">{t.desc}</p>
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
