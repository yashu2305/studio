"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GraduationCap, ArrowRight, Star } from "lucide-react"
import { Logo } from "@/components/logo"

const stats = [
    { value: "500+", label: "Verified Hostels" },
    { value: "200+", label: "Mess Options" },
    { value: "50+", label: "Cities" },
    { value: "4.8", label: "Average Rating", icon: Star },
]

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Features
            </Link>
            <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              How it Works
            </Link>
            <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Login
            </Link>
            <Link href="/login">
                <Button className="bg-gradient-to-r from-green-500 to-teal-400 text-white rounded-full px-6">
                    Get Started
                </Button>
            </Link>
          </nav>
          <div className="md:hidden">
            <Link href="/login">
                <Button variant="outline">
                    Get Started
                </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="flex items-center justify-center min-h-screen pt-16">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="inline-block rounded-full bg-secondary px-4 py-2 text-sm">
                <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-green-600" />
                    <span className="font-medium">Trusted by 10,000+ Students</span>
                </div>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">
                Find Your Perfect <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-400">
                  Student Home
                </span>
              </h1>
              <p className="max-w-[700px] text-muted-foreground md:text-lg">
                Discover verified hostels and delicious mess options in your new city. Safe, affordable, and student-friendly accommodations designed for your success.
              </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/hostel-search">
                    <Button size="lg" className="bg-gradient-to-r from-green-500 to-teal-400 text-white rounded-full px-8">
                        Start Your Journey <ArrowRight className="ml-2 h-4 w-4"/>
                    </Button>
                  </Link>
                  <Link href="#">
                    <Button size="lg" variant="outline" className="rounded-full px-8">List Your Property</Button>
                  </Link>
              </div>
              <div className="w-full pt-16">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    {stats.map((stat) => (
                        <div key={stat.label} className="flex flex-col items-center">
                            <div className="flex items-center">
                                <h3 className="text-4xl font-bold">{stat.value}</h3>
                                {stat.icon && <stat.icon className="h-6 w-6 ml-1 text-yellow-400 fill-yellow-400"/>}
                            </div>
                            <p className="text-muted-foreground">{stat.label}</p>
                        </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
