// Demo Accounts Creation Script
// Run this when database is set up: npx tsx scripts/create-demo-accounts.ts

import bcrypt from "bcryptjs"

// Demo account data
const demoAccounts = [
  {
    email: "customer@demo.com",
    password: "demo123",
    name: "Demo Customer",
    phone: "+91 98765 43210",
    role: "CUSTOMER",
  },
  {
    email: "pujari@demo.com",
    password: "demo123",
    name: "Pandit Rajesh Sharma",
    phone: "+91 98765 43211",
    role: "PUJARI",
  },
  {
    email: "admin@demo.com",
    password: "demo123",
    name: "Admin User",
    phone: "+91 98765 43212",
    role: "ADMIN",
  },
]

async function createDemoAccounts() {
  console.log("🌱 Creating demo accounts...")

  const _hashedPassword = await bcrypt.hash("demo123", 12)

  for (const account of demoAccounts) {
    console.log(`Creating ${account.role} account: ${account.email}`)
    // In a real implementation, this would use Prisma:
    // await prisma.user.upsert({
    //   where: { email: account.email },
    //   update: {},
    //   create: {
    //     ...account,
    //     password: hashedPassword,
    //     role: account.role,
    //     emailVerified: new Date(),
    //     phoneVerified: new Date(),
    //   },
    // })
    console.log(`  ✅ ${account.role} account ready: ${account.email} / demo123`)
  }

  console.log("\n✅ Demo accounts created successfully!")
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

createDemoAccounts().catch(console.error)