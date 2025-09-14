"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Bird, Home, Utensils, Users, Package, ShieldCheck, MessageCircle, Search, UserCheck, Bed } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
   {
    icon: ShieldCheck,
    title: "Verified Listings & Safety",
    description: "Browse with confidence. We offer verified properties and safety scores for localities to ensure your peace of mind.",
  },
  {
    icon: MessageCircle,
    title: "Peer Community & Support",
    description: "Connect with fellow students, join forums, and get local tips and support from our community.",
  },
]

const howItWorks = [
  {
    icon: Search,
    title: "1. Search & Discover",
    description: "Use our powerful filters to find the perfect hostel, mess, and potential roommates in your new city."
  },
  {
    icon: UserCheck,
    title: "2. Match & Connect",
    description: "Leverage our AI to find compatible roommates and connect with property owners directly through the platform."
  },
  {
    icon: Bed,
    title: "3. Book & Settle In",
    description: "Secure your accommodation and services with our easy booking process. Welcome to your new nest!"
  }
];

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between p-4 px-6 border-b">
        <div className="flex items-center gap-2">
            <Bird className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold font-headline">Student Nest</h1>
        </div>
        <nav className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="outline">Login / Sign Up</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-card">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-center">
              <div className="space-y-4">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Your Relocation Partner</div>
                <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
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
              <Image
                src="https://picsum.photos/seed/1/600/400"
                width="600"
                height="400"
                alt="Happy students moving into a new city"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover"
                data-ai-hint="happy students relocating"
              />
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h3 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Everything You Need In One Place</h3>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  We've built a comprehensive ecosystem to solve every challenge a student faces when relocating for their education.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 mt-12">
              {features.map((feature, index) => (
                <div key={index} className="grid gap-1 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-full text-primary">
                        <feature.icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold font-headline">{feature.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h3 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">How It Works</h3>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Getting started is as easy as one, two, three.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
              <Image
                  src="https://picsum.photos/seed/2/600/800"
                  width="600"
                  height="800"
                  alt="A student searching on a laptop"
                  className="mx-auto aspect-[3/4] overflow-hidden rounded-xl object-cover"
                  data-ai-hint="student searching laptop"
                />
              <div className="flex flex-col justify-center space-y-8">
                {howItWorks.map((step, index) => (
                  <div key={index} className="grid gap-1">
                     <div className="flex items-center gap-3 mb-2">
                      <div className="p-3 bg-primary/10 rounded-full text-primary">
                          <step.icon className="w-6 h-6" />
                      </div>
                      <h4 className="text-xl font-bold font-headline">{step.title}</h4>
                    </div>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                ))}
              </div>
               <Image
                  src="https://picsum.photos/seed/3/600/800"
                  width="600"
                  height="800"
                  alt="Student moving into a room"
                  className="mx-auto aspect-[3/4] overflow-hidden rounded-xl object-cover lg:order-last"
                  data-ai-hint="student moving room"
                />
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