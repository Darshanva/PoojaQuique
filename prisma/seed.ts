import { PrismaClient, Role, BookingStatus, PaymentStatus } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10)

  // Users
  const customer = await prisma.user.upsert({
    where: { email: "customer@demo.com" },
    update: { passwordHash, role: Role.CUSTOMER },
    create: {
      id: "demo_customer",
      name: "Darshan Patel",
      email: "customer@demo.com",
      phone: "9876543210",
      passwordHash,
      role: Role.CUSTOMER,
    },
  })

  const pujariUser = await prisma.user.upsert({
    where: { email: "pujari@demo.com" },
    update: { passwordHash, role: Role.PUJARI },
    create: {
      id: "demo_pujari",
      name: "Shri Sharma Ji",
      email: "pujari@demo.com",
      phone: "9876543211",
      passwordHash,
      role: Role.PUJARI,
    },
  })

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: { passwordHash, role: Role.ADMIN },
    create: {
      id: "demo_admin",
      name: "Admin User",
      email: "admin@demo.com",
      phone: "9876543212",
      passwordHash,
      role: Role.ADMIN,
    },
  })

  // Pujari profile
  const pujari = await prisma.pujari.upsert({
    where: { userId: pujariUser.id },
    update: {},
    create: {
      userId: pujariUser.id,
      shopName: "Sharma Vedic Services",
      bio: "20+ years of Vedic rituals across Mumbai and Pune.",
      ratingAvg: 4.9,
      reviewCount: 128,
      trustScore: 96,
      isVerified: true,
      experienceYrs: 22,
      languages: ["Hindi", "Sanskrit", "Marathi", "English"],
      specialities: ["Satyanarayan Puja", "Griha Pravesh", "Wedding"],
      city: "Mumbai",
      lat: 19.076,
      lng: 72.8777,
      basePrice: 2500,
    },
  })

  // Services
  const services = [
    {
      slug: "ganesh-puja",
      name: "Ganesh Puja",
      description: "Traditional Ganesh worship for new beginnings.",
      durationMin: 90,
      basePrice: 2100,
      category: "Festival",
      popular: true,
    },
    {
      slug: "satyanarayan-puja",
      name: "Satyanarayan Puja",
      description: "Full Satyanarayan Katha with prasad.",
      durationMin: 120,
      basePrice: 3500,
      category: "Home",
      popular: true,
    },
    {
      slug: "griha-pravesh",
      name: "Griha Pravesh",
      description: "Housewarming ceremony with vastu alignment.",
      durationMin: 150,
      basePrice: 4200,
      category: "Home",
      popular: true,
    },
    {
      slug: "lakshmi-puja",
      name: "Lakshmi Puja",
      description: "Prosperity ritual for Diwali and business openings.",
      durationMin: 90,
      basePrice: 2800,
      category: "Festival",
      popular: true,
    },
    {
      slug: "navagraha-shanti",
      name: "Navagraha Shanti",
      description: "Planetary peace ritual for dosha remedies.",
      durationMin: 180,
      basePrice: 5500,
      category: "Remedial",
      popular: false,
    },
    {
      slug: "wedding",
      name: "Vedic Wedding",
      description: "Complete Vedic marriage rituals.",
      durationMin: 300,
      basePrice: 25000,
      category: "Lifecycle",
      popular: true,
    },
  ]

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    })
  }

  const satya = await prisma.service.findUnique({
    where: { slug: "satyanarayan-puja" },
  })

  // Sample booking
  if (satya) {
    const existing = await prisma.booking.findFirst({
      where: { customerId: customer.id, serviceId: satya.id },
    })
    if (!existing) {
      const booking = await prisma.booking.create({
        data: {
          customerId: customer.id,
          pujariId: pujari.id,
          serviceId: satya.id,
          scheduledTime: new Date("2026-12-05T18:00:00+05:30"),
          status: BookingStatus.ACCEPTED,
          address: "At home · Family, Mumbai",
          lat: 19.076,
          lng: 72.8777,
          fare: 3500,
          notes: "Seed booking",
        },
      })
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          amount: 3500,
          status: PaymentStatus.PAID,
          razorpayOrderId: "order_seed_demo",
          razorpayPaymentId: "pay_seed_demo",
        },
      })
    }
  }

  // Wallet for customer
  await prisma.wallet.upsert({
    where: { userId: customer.id },
    update: {},
    create: {
      userId: customer.id,
      balance: 1500,
      currency: "INR",
      transactions: {
        create: {
          amount: 1500,
          type: "credit",
          description: "Welcome credit",
        },
      },
    },
  })

  console.log("Seed complete:", {
    customer: customer.email,
    pujari: pujariUser.email,
    admin: admin.email,
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
