"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Bird, Home, Utensils, Users, Package } from "lucide-react"

import { Button } from "@/components/ui/button"
import placeholderImages from "@/app/lib/placeholder-images.json"

const features = [
  {
    icon: Home,
    title: "Comprehensive Hostel Search",
    description: "Easily find and filter through a wide variety of hostels and PGs based on location, price, and amenities.",
  },
  {
    icon: Utensils,
    title: "Mess Service Discovery",
    description: "Discover nearby mess services that suit your dietary preferences and budget.",
  },
  {
    icon: Users,
    title: "AI Roommate Matching",
    description: "Our AI-powered tool helps you find compatible roommates based on your lifestyle and preferences.",
  },
  {
    icon: Package,
    title: "Relocation Bundles",
    description: "Simplify your move with our one-click relocation bundles that include accommodation and essential services.",
  },
]

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="flex items-center justify-between p-4 px-6 border-b bg-card">
        <Link href="/" className="flex items-center gap-2">
            <Bird className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Student Nest</h1>
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
           <Link href="/register">
            <Button>Sign Up</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40 bg-card">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-16 items-center">
              <div className="space-y-4">
                <div className="inline-block rounded-lg bg-secondary text-secondary-foreground px-3 py-1 text-sm font-medium">Your Relocation Partner</div>
                <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                  Seamless Student Relocation Starts Here
                </h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Student Nest is your one-stop platform to find the perfect hostel, mess service, and even a compatible roommate. We make your move to a new city effortless.
                </p>
                <Link href="/login">
                  <Button size="lg" className="mt-4">
                    Get Started <ArrowRight className="ml-2" />
                  </Button>
                </Link>
              </div>
              <div className="relative">
                <Image
                    src={placeholderImages.hero.src}
                    width={placeholderImages.hero.width}
                    height={placeholderImages.hero.height}
                    alt={placeholderImages.hero.alt}
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover animate-float"
                    data-ai-hint="white background"
                />
                <div className="absolute -bottom-4 -left-4 w-40 h-40 bg-secondary/50 rounded-full blur-2xl animate-spin-slow -z-10"></div>
                <div className="absolute -top-4 -right-4 w-40 h-40 bg-primary/20 rounded-full blur-2xl animate-spin-slow animation-delay-4000 -z-10"></div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-16 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h3 className="text-3xl font-bold tracking-tighter sm:text-5xl">Everything You Need In One Place</h3>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  We've built a comprehensive ecosystem to solve every challenge a student faces when relocating for their education.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 lg:grid-cols-2 mt-12">
              {features.map((feature, index) => (
                <div key={index} className="grid gap-1 p-6 rounded-xl border-2 hover:border-primary/50 hover:shadow-lg transition-all">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-secondary rounded-full text-primary">
                        <feature.icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-semibold">{feature.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Student Nest. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  )
}