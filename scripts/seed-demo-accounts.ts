import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding demo accounts...")

  // Hash passwords
  const hashedPassword = await bcrypt.hash("demo123", 12)

  // Demo Customer Account
  const customer = await prisma.user.upsert({
    where: { email: "customer@demo.com" },
    update: {},
    create: {
      email: "customer@demo.com",
      name: "Demo Customer",
      phone: "+91 98765 43210",
      password: hashedPassword,
      role: "CUSTOMER",
      emailVerified: new Date(),
      phoneVerified: new Date(),
    },
  })

  // Demo Pujari Account
  const pujari = await prisma.user.upsert({
    where: { email: "pujari@demo.com" },
    update: {},
    create: {
      email: "pujari@demo.com",
      name: "Pandit Rajesh Sharma",
      phone: "+91 98765 43211",
      password: hashedPassword,
      role: "PUJARI",
      emailVerified: new Date(),
      phoneVerified: new Date(),
    },
  })

  // Demo Admin Account
  const _admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      email: "admin@demo.com",
      name: "Admin User",
      phone: "+91 98765 43212",
      password: hashedPassword,
      role: "ADMIN",
      emailVerified: new Date(),
      phoneVerified: new Date(),
    },
  })

  // Create Pujari Profile for demo pujari
  await prisma.pujariProfile.upsert({
    where: { userId: pujari.id },
    update: {},
    create: {
      userId: pujari.id,
      experience: "15 years",
      education: "Shastri, Varanasi",
      languages: ["Hindi", "English", "Sanskrit"],
      sects: ["Smarta", "Shaiva"],
      specialties: ["Ganesh Puja", "Satyanarayan Katha", "Griha Pravesh", "Navagraha Shanti"],
      priceRange: "₹2,100 - ₹5,500",
      location: "Andheri West, Mumbai",
      bio: "Pandit Rajesh Sharma comes from a lineage of Vedic scholars spanning five generations. He completed his Shastri degree from the prestigious Banaras Hindu University, Varanasi, specializing in Karmakanda (ritual procedures) and Jyotish (astrology). With over 15 years of experience conducting ceremonies across Mumbai, he is known for his precise pronunciation, deep understanding of ritual significance, and compassionate approach to guiding families through important life events.",
      certificates: [
        { name: "Shastri (Vedic Studies)", issuer: "Banaras Hindu University", year: "2008" },
        { name: "Karmakanda Certification", issuer: "All India Vedic Academy", year: "2010" },
        { name: "Jyotish Praveena", issuer: "Bharatiya Vidya Bhavan", year: "2012" },
        { name: "Background Verification", issuer: "PujaQuick Trust & Safety", year: "2024" },
        { name: "Police Clearance Certificate", issuer: "Mumbai Police", year: "2024" },
      ],
      trustScore: 96,
      availableNow: true,
    },
  })

  // Create Pujari Services
  const services = [
    { name: "Ganesh Puja", price: 2100, duration: "1.5 hrs", popular: true, category: "Popular" },
    { name: "Satyanarayan Katha", price: 4200, duration: "3 hrs", popular: true, category: "Popular" },
    { name: "Griha Pravesh", price: 5500, duration: "3 hrs", popular: true, category: "Home & Property" },
    { name: "Navagraha Shanti", price: 6500, duration: "3 hrs", popular: true, category: "Planetary Peace" },
    { name: "Rudrabhishek", price: 5100, duration: "2.5 hrs", popular: false, category: "Popular" },
    { name: "Mundan Ceremony", price: 3100, duration: "1.5 hrs", popular: false, category: "Life Ceremonies" },
    { name: "Namkaran Sanskar", price: 2800, duration: "1.5 hrs", popular: false, category: "Life Ceremonies" },
    { name: "Vastu Shanti", price: 4500, duration: "2.5 hrs", popular: false, category: "Home & Property" },
  ]

  for (const service of services) {
    await prisma.pujariService.upsert({
      where: {
        pujariId_name: {
          pujariId: pujari.id,
          name: service.name,
        },
      },
      update: {},
      create: {
        pujariId: pujari.id,
        name: service.name,
        price: service.price,
        duration: service.duration,
        popular: service.popular,
        category: service.category,
      },
    })
  }

  // Create Pujari Availability
  const availability = [
    { date: new Date("2024-12-15"), slots: ["09:00 AM", "11:00 AM", "04:00 PM", "06:00 PM"] },
    { date: new Date("2024-12-16"), slots: ["10:00 AM", "02:00 PM", "05:00 PM"] },
    { date: new Date("2024-12-17"), slots: ["09:30 AM", "12:00 PM", "04:30 PM"] },
    { date: new Date("2024-12-18"), slots: ["08:00 AM", "11:00 AM", "03:00 PM", "06:30 PM"] },
    { date: new Date("2024-12-19"), slots: ["10:00 AM", "01:00 PM", "05:00 PM"] },
    { date: new Date("2024-12-20"), slots: ["09:00 AM", "11:30 AM", "04:00 PM"] },
  ]

  for (const avail of availability) {
    await prisma.pujariAvailability.upsert({
      where: {
        pujariId_date: {
          pujariId: pujari.id,
          date: avail.date,
        },
      },
      update: {},
      create: {
        pujariId: pujari.id,
        date: avail.date,
        slots: avail.slots,
      },
    })
  }

  // Create Pujari Reviews
  const reviews = [
    {
      userId: customer.id,
      pujariId: pujari.id,
      rating: 5,
      service: "Ganesh Puja",
      text: "Booked a Ganesh Puja for my son's birthday at 6 PM, and Pujari ji arrived by 8:30 PM with all samagri! The ceremony was beautiful, and he explained every mantra's meaning. The Blitz mode is truly magical.",
      verified: true,
    },
    {
      userId: customer.id,
      pujariId: pujari.id,
      rating: 5,
      service: "Griha Pravesh",
      text: "Moved into our new home and needed a Griha Pravesh urgently. PujaQuick delivered a verified Pujari within 2.5 hours! He brought all materials, performed the Vastu Puja beautifully, and even blessed our home office. Exceptional service.",
      verified: true,
    },
    {
      userId: customer.id,
      pujariId: pujari.id,
      rating: 5,
      service: "Navagraha Shanti",
      text: "Was skeptical about booking online, but the Trust Score system gave me confidence. My Pujari had 4.9 rating with 200+ reviews. He performed Navagraha Shanti for my father's health — the dedication was palpable. Highly recommend.",
      verified: true,
    },
  ]

  for (const review of reviews) {
    await prisma.pujariReview.upsert({
      where: {
        userId_pujariId: {
          userId: review.userId,
          pujariId: review.pujariId,
        },
      },
      update: {},
      create: {
        userId: review.userId,
        pujariId: review.pujariId,
        rating: review.rating,
        service: review.service,
        text: review.text,
        verified: review.verified,
      },
    })
  }

  console.log("✅ Demo accounts created successfully!")
  console.log("\n📋 Demo Accounts:")
  console.log("┌────────────────────┬──────────────────────┬──────────────┬────────────┐")
  console.log("│ Role               │ Email                │ Password     │ Name       │")
  console.log("├────────────────────┼──────────────────────┼──────────────┼────────────┤")
  console.log("│ Customer           │ customer@demo.com    │ demo123      │ Demo User  │")
  console.log("│ Pujari             │ pujari@demo.com      │ demo123      │ Pandit Ji  │")
  console.log("│ Admin              │ admin@demo.com       │ demo123      │ Admin      │")
  console.log("└────────────────────┴──────────────────────┴──────────────┴────────────┘")
  console.log("\n🔐 All passwords are: demo123")
}

main()
  .catch((e) => {
    console.error("❌ Error seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })