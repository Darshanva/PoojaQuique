import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Calendar, Clock, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Blog | PujaQuick",
  description: "Guides, rituals, and stories from the PujaQuick community.",
}

const posts = [
  {
    slug: "how-to-choose-right-muhurtha",
    title: "How to Choose the Right Muhurtha for Your Puja",
    excerpt:
      "Understanding Panchang and auspicious timings can make a big difference. Learn how to pick the best date and time for Ganesh Puja, Griha Pravesh, and more.",
    category: "Guides",
    readTime: "6 min",
    date: "15 Nov 2026",
  },
  {
    slug: "what-to-ask-your-pujari",
    title: "10 Questions to Ask Before Booking a Pujari",
    excerpt:
      "From gotra and language to samagri and travel charges — a practical checklist so you book with confidence and avoid last-minute surprises.",
    category: "Tips",
    readTime: "5 min",
    date: "10 Nov 2026",
  },
  {
    slug: "ganesh-chaturthi-at-home",
    title: "Ganesh Chaturthi at Home: Simple Rituals & Checklist",
    excerpt:
      "Bring home Bappa the right way. A step-by-step guide for first-time hosts, including samagri list and how to book a verified Pujari on PujaQuick.",
    category: "Festivals",
    readTime: "8 min",
    date: "02 Nov 2026",
  },
  {
    slug: "wedding-puja-packages",
    title: "Wedding Season Guide: Puja Packages Explained",
    excerpt:
      "Roka, engagement, and wedding rituals can get overwhelming. We break down common packages, duration, and what is included so you can plan better.",
    category: "Weddings",
    readTime: "7 min",
    date: "28 Oct 2026",
  },
  {
    slug: "trust-score-explained",
    title: "What is Trust Score? How We Verify Pujaris",
    excerpt:
      "Background checks, reviews, completion rate, and responsiveness — how PujaQuick builds Trust Score so you can book verified experts with peace of mind.",
    category: "Platform",
    readTime: "4 min",
    date: "20 Oct 2026",
  },
  {
    slug: "samagri-delivery-tips",
    title: "Samagri Made Easy: What You Need for Common Pujas",
    excerpt:
      "Flowers, incense, sweets, and more. A clear list of essentials for Ganesh Puja, Lakshmi Puja, and Griha Pravesh — plus how to get them delivered.",
    category: "Guides",
    readTime: "5 min",
    date: "12 Oct 2026",
  },
]

export default function BlogPage() {
  return (
    <div className="pq-temple-canvas min-h-dvh text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12">
            <h1 className="font-heading text-4xl font-bold mb-3">Blog</h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Guides, rituals, and stories from the PujaQuick community — muhurtha tips,
              pujari selection, festival prep, and more.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-soft hover:shadow-md transition-shadow flex flex-col"
              >
                <span className="inline-flex w-fit text-xs font-semibold uppercase tracking-wide text-primary bg-primary/10 px-2.5 py-1 rounded-full mb-3">
                  {post.category}
                </span>
                <h2 className="font-heading text-lg font-bold mb-2 leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-4">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    {post.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {post.readTime}
                  </span>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Read more
                  <ArrowRight className="size-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
