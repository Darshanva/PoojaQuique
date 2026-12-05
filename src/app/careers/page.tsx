import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Careers | PujaQuick",
  description: "Join the PujaQuick team and help preserve traditional ceremonies.",
}

const roles = [
  {
    title: "Frontend Developer",
    location: "Mumbai, India",
    type: "Full-time",
  },
  {
    title: "Operations Manager",
    location: "Remote / Mumbai",
    type: "Full-time",
  },
  {
    title: "Customer Support Specialist",
    location: "Remote",
    type: "Full-time",
  },
]

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Join Our Team</h1>
          <p className="text-muted-foreground mb-8">
            Help us bring traditional ceremonies to modern families. We&apos;re looking for
            passionate people who care about culture, technology, and service.
          </p>
          <div className="space-y-6">
            {roles.map((role) => (
              <div key={role.title} className="border border-border rounded-lg p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-foreground">{role.title}</h3>
                  <span className="text-sm font-medium text-muted-foreground">
                    {role.type}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">{role.location}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-muted-foreground">
            Currently, we are not actively hiring. Please email your resume to
            careers@pujaquick.com and we will keep your profile on file.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}