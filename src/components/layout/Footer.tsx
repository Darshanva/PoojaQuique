"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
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

export function Footer() {
  return (
    <footer className="relative border-t border-border bg-card">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        {/* Main Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-10 sm:gap-8 lg:gap-12 mb-12 sm:mb-16">
          {/* Brand Column */}
          <motion.div
            className="col-span-2 md:col-span-4 lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link href="/" className="flex items-center gap-2 mb-6" aria-label="PujaQuick Home">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                <span className="font-heading text-2xl font-bold text-primary-foreground">PQ</span>
              </div>
              <span className="font-heading text-2xl font-bold text-foreground">PujaQuick</span>
            </Link>

            <p className="text-muted-foreground text-base leading-relaxed mb-8 max-w-xs">
              Your Personal Spiritual Gateway — Instant, Verified, and Traditional.
              Book certified Pujaris for any ceremony with AI-powered matching and 3-hour Blitz mode.
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-3 mb-8">
              {trustBadges.map((badge) => (
                <span
                  key={badge.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-full text-foreground hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <badge.icon className="size-3.5 text-primary" />
                  {badge.label}
                </span>
              ))}
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl glass text-foreground hover:text-primary hover:bg-primary/10 transition-all group"
                >
                  <social.icon className="size-5 group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Services */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <h3 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Services</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-foreground hover:text-primary transition-colors flex items-center gap-2 group"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            <h3 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-foreground hover:text-primary transition-colors flex items-center gap-2 group"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Company */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h3 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-foreground hover:text-primary transition-colors flex items-center gap-2 group"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25, duration: 0.5 }}
          >
            <h3 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Contact Us</h3>
            <ul className="space-y-3" role="list">
              <li>
                <a href="tel:+918000000000" className="flex min-w-0 items-center gap-2 text-foreground hover:text-primary transition-colors">
                  <Phone className="size-4 shrink-0 text-primary" />
                  <span className="min-w-0 break-all">+91 80000 00000</span>
                </a>
              </li>
              <li>
                <a href="mailto:support@pujaquick.com" className="flex min-w-0 items-center gap-2 text-foreground hover:text-primary transition-colors">
                  <Mail className="size-4 shrink-0 text-primary" />
                  <span className="min-w-0 break-all">support@pujaquick.com</span>
                </a>
              </li>
              <li>
                <address className="flex items-start gap-2 text-foreground not-italic">
                  <MapPin className="size-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>PujaQuick Technologies Pvt Ltd<br />Mumbai, Maharashtra, India</span>
                </address>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Divider */}
        <motion.div
          className="border-t border-border mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
        />

        {/* Bottom Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Copyright */}
          <motion.p
            className="text-sm text-muted-foreground text-center md:text-left"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.35, duration: 0.5 }}
          >
            © <CurrentYear /> PujaQuick Technologies Pvt Ltd. All rights reserved.
          </motion.p>

          {/* Legal Links */}
          <motion.nav
            className="flex flex-wrap items-center justify-center md:justify-end gap-6"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.5 }}
            aria-label="Legal links"
          >
            {footerLinks.legal.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </motion.nav>

          {/* Back to Top */}
          <motion.button
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,0px))] right-4 sm:right-6 inline-flex min-h-11 min-w-11 items-center justify-center p-3 rounded-xl glass text-foreground hover:text-primary hover:bg-primary/10 transition-all z-40"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-200px" }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <ArrowUp className="size-5 text-primary" />
          </motion.button>
        </div>

        {/* Language Selector */}
        <motion.div
          className="mt-12 pt-8 border-t border-border text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.45, duration: 0.5 }}
        >
          <p className="text-sm text-muted-foreground mb-3">Available in:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {["English", "हिंदी", "தமிழ்", "বাংলা", "मराठी"].map((lang) => (
              <span
                key={lang}
                className="px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-full text-foreground hover:text-foreground hover:border-primary/30 transition-all"
              >
                {lang}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  )
}