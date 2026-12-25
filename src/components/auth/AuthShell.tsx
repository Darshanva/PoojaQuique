import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Flame, ShieldCheck, Sparkles, Clock, ArrowLeft } from "lucide-react"

type AuthShellProps = {
  title: string
  subtitle: string
  children: React.ReactNode
}

const assurances = [
  { icon: ShieldCheck, label: "Verified, background-checked Pujaris" },
  { icon: Clock, label: "Blitz bookings confirmed in 3 hours" },
  { icon: Sparkles, label: "AI-matched ceremonies, traditional prices" },
]

/**
 * Shared auth frame — dark-olive brand panel with the temple/sunset artwork
 * on the left, cream form panel on the right. Used by login, signup and
 * password-reset routes so every auth screen shares one visual language.
 */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="relative z-10 mx-auto grid w-full max-w-5xl overflow-hidden rounded-[1.75rem] border border-[#EBD6C4] bg-[#FFF8F0] shadow-[0_40px_90px_-50px_rgba(37,53,31,0.75)] lg:min-h-[620px] lg:grid-cols-2">
      {/* Brand panel — temple at sunset */}
      <aside className="relative hidden overflow-hidden bg-[#25351F] lg:block">
        <Image
          src="/hero-temple-sunset-mobile.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 512px, 1px"
          loading="eager"
          className="object-cover object-[50%_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,33,18,0.42)_0%,rgba(22,33,18,0.34)_22%,rgba(22,33,18,0.42)_50%,rgba(22,33,18,0.62)_76%,rgba(20,30,16,0.90)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,33,18,0.66)_0%,rgba(22,33,18,0.42)_38%,rgba(22,33,18,0.14)_68%,rgba(22,33,18,0)_88%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#25351F] to-transparent"
        />

        <div className="relative flex h-full flex-col justify-between p-8 xl:p-10">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5" aria-label="PujaQuick Home">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#FBE7BE] via-[#E7C57C] to-[#C3933F] text-[#25351F] shadow-[0_12px_24px_-12px_rgba(0,0,0,0.7)] ring-1 ring-white/40">
              <Flame className="size-5" strokeWidth={1.9} />
            </span>
            <span className="font-heading text-2xl font-bold text-[#FFF8F0]">PujaQuick</span>
          </Link>

          <div>
            <p className="eyebrow !text-[#F0C88A]">Your Personal Spiritual Gateway</p>
            <h2 className="mt-3 max-w-sm font-heading text-[30px] font-semibold leading-[1.12] tracking-tight text-[#FFF8F0] xl:text-[34px]">
              Every ceremony, performed with tradition — booked in minutes.
            </h2>
            <ul className="mt-6 space-y-3" role="list">
              {assurances.map((a) => (
                <li key={a.label} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#F5D7BA]">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#FFF8F0]/14 ring-1 ring-[#D4A853]/40">
                    <a.icon className="size-3.5 text-[#F0C88A]" />
                  </span>
                  {a.label}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[11.5px] text-[#F5D7BA]/70">
            100K+ families · 4.9/5 average rating · 2500+ verified pujaris
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <section className="flex flex-col justify-center px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-[#303D25] transition-colors hover:text-[#9C4C30]"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <div className="mb-7">
          <h1 className="font-heading text-[26px] font-bold leading-tight tracking-tight text-[#292524] sm:text-[30px]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#74665C]">{subtitle}</p>
        </div>

        {children}

        {/* Mobile brand strip — the panel art is hidden below lg */}
        <div className="mt-8 flex items-center justify-center gap-2 border-t border-[#EBD6C4] pt-5 text-[11.5px] font-medium text-[#74665C] lg:hidden">
          <ShieldCheck className="size-3.5 text-[#2F7D46]" />
          Secure sign-in · Verified pujaris · Traditional prices
        </div>
      </section>
    </div>
  )
}
