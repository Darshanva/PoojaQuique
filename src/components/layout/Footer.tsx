"use client"

import * as React from "react"
import Link from "next/link"
import {
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Send,
  Camera,
  Play,
  ArrowUp,
  Shield,
  Users,
  Star,
  Heart,
  Flame,
} from "lucide-react"
import { CurrentYear } from "@/components/ui/CurrentYear"

const footerLinks = {
  company: [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Press", href: "/press" },
    { label: "Blog", href: "/blog" },
    { label: "Affiliate Program", href: "/affiliate" },
  ],
  services: [
    { label: "All Ceremonies", href: "/services" },
    { label: "Wedding Packages", href: "/services/wedding-ceremony" },
    { label: "Home Ceremonies", href: "/services/griha-pravesh" },
    { label: "Planetary Peace", href: "/services/navagraha-shanti" },
    { label: "Custom Rituals", href: "/services" },
  ],
  support: [
    { label: "Help Center", href: "/help" },
    { label: "Contact Us", href: "/contact" },
    { label: "FAQs", href: "/faq" },
    { label: "Safety Guidelines", href: "/safety" },
    { label: "Refund Policy", href: "/refunds" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
    { label: "Disclaimer", href: "/disclaimer" },
  ],
}

const socialLinks = [
  { icon: MessageSquare, href: "https://facebook.com/pujaquick", label: "Facebook" },
  { icon: Send, href: "https://twitter.com/pujaquick", label: "Twitter" },
  { icon: Camera, href: "https://instagram.com/pujaquick", label: "Instagram" },
  { icon: Play, href: "https://youtube.com/pujaquick", label: "YouTube" },
]

const trustBadges = [
  { icon: Shield, label: "Verified Pujaris" },
  { icon: Users, label: "100K+ Families" },
  { icon: Star, label: "4.9/5 Rating" },
  { icon: Heart, label: "Satisfaction Guaranteed" },
]

const linkClass =
  "text-[#F5D7BA]/85 transition-colors hover:text-[#FFF8F0] flex items-center gap-2 group"

export function Footer() {
  return (
    <footer className="relative border-t border-[#D4A853]/30 bg-[linear-gradient(180deg,#2C3B23_0%,#25351F_60%,#1E2A17_100%)] text-[#F3E7D8]">
      <div className="gold-rule opacity-50" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        {/* Main Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-10 sm:gap-8 lg:gap-12 mb-12 sm:mb-16">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2 animate-in fade-in duration-300">
            <Link href="/" className="flex items-center gap-2.5 mb-6" aria-label="PujaQuick Home">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#FBE7BE] via-[#E7C57C] to-[#C3933F] text-[#25351F] shadow-[0_12px_24px_-12px_rgba(0,0,0,0.7)] ring-1 ring-white/40">
                <Flame className="size-5" strokeWidth={1.9} />
              </span>
              <span className="font-heading text-2xl font-bold text-[#FFF8F0]">PujaQuick</span>
            </Link>

            <p className="text-[#F5D7BA]/85 text-[15px] leading-relaxed mb-8 max-w-xs">
              Your Personal Spiritual Gateway — Instant, Verified, and Traditional.
              Book certified Pujaris for any ceremony with AI-powered matching and 3-hour Blitz mode.
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-2.5 mb-8">
              {trustBadges.map((badge) => (
                <span
                  key={badge.label}
                  className="flex items-center gap-1.5 rounded-full border border-[#D4A853]/35 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#F5D7BA] transition-all hover:border-[#D4A853]/60 hover:text-[#FFF8F0]"
                >
                  <badge.icon className="size-3.5 text-[#D4A853]" />
                  {badge.label}
                </span>
              ))}
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl border border-white/10 bg-white/[0.06] text-[#F5D7BA] transition-all hover:border-[#D4A853]/50 hover:bg-white/[0.12] hover:text-[#FFF8F0] group"
                >
                  <social.icon className="size-5 group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div className="animate-in fade-in duration-300">
            <h3 className="font-heading text-[11px] font-bold text-[#D4A853] uppercase tracking-[0.16em] mb-4">Services</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="animate-in fade-in duration-300">
            <h3 className="font-heading text-[11px] font-bold text-[#D4A853] uppercase tracking-[0.16em] mb-4">Support</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="animate-in fade-in duration-300">
            <h3 className="font-heading text-[11px] font-bold text-[#D4A853] uppercase tracking-[0.16em] mb-4">Company</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="animate-in fade-in duration-300">
            <h3 className="font-heading text-[11px] font-bold text-[#D4A853] uppercase tracking-[0.16em] mb-4">Contact Us</h3>
            <ul className="space-y-3" role="list">
              <li>
                <a href="tel:+918000000000" className="flex min-w-0 items-center gap-2 text-[#F5D7BA]/85 transition-colors hover:text-[#FFF8F0]">
                  <Phone className="size-4 shrink-0 text-[#D4A853]" />
                  <span className="min-w-0 break-all">+91 80000 00000</span>
                </a>
              </li>
              <li>
                <a href="mailto:support@pujaquick.com" className="flex min-w-0 items-center gap-2 text-[#F5D7BA]/85 transition-colors hover:text-[#FFF8F0]">
                  <Mail className="size-4 shrink-0 text-[#D4A853]" />
                  <span className="min-w-0 break-all">support@pujaquick.com</span>
                </a>
              </li>
              <li>
                <address className="flex items-start gap-2 text-[#F5D7BA]/85 not-italic">
                  <MapPin className="size-4 text-[#D4A853] mt-0.5 flex-shrink-0" />
                  <span>PujaQuick Technologies Pvt Ltd<br />Mumbai, Maharashtra, India</span>
                </address>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 mb-8 animate-in fade-in duration-300" />

        {/* Bottom Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-[#F5D7BA]/70 text-center md:text-left animate-in fade-in duration-300">
            © <CurrentYear /> PujaQuick Technologies Pvt Ltd. All rights reserved.
          </p>

          <nav
            className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-2 animate-in fade-in duration-300"
            aria-label="Legal links"
          >
            {footerLinks.legal.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-[#F5D7BA]/70 transition-colors hover:text-[#FFF8F0]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Back to Top */}
          <button
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,0px))] right-4 sm:right-6 inline-flex min-h-11 min-w-11 items-center justify-center p-3 rounded-xl border border-[#D4A853]/35 bg-[#303D25]/90 text-[#F5D7BA] shadow-lg transition-all hover:bg-[#3A4A2C] hover:text-[#FFF8F0] z-40 animate-in fade-in duration-300"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
          >
            <ArrowUp className="size-5" />
          </button>
        </div>

        {/* Language Selector */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center animate-in fade-in duration-300">
          <p className="text-sm text-[#F5D7BA]/70 mb-3">Available in:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {["English", "हिंदी", "தமிழ்", "বাংলা", "मराठी"].map((lang) => (
              <span
                key={lang}
                className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-[#F5D7BA] transition-all hover:border-[#D4A853]/50 hover:text-[#FFF8F0]"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
