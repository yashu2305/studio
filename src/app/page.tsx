
"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GraduationCap, ArrowRight, Star, Shield, MapPin, DollarSign, Sparkles, CheckCircle2 } from "lucide-react"
import { Logo } from "@/components/logo"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"

const stats = [
    { value: "500+", label: "Verified Hostels" },
    { value: "200+", label: "Mess Options" },
    { value: "50+", label: "Cities" },
    { value: "4.8", label: "Average Rating", icon: Star },
]

const features = [
    {
        icon: Shield,
        title: "Verified & Safe",
        description: "Every property is manually verified by our team to ensure your safety and comfort.",
    },
    {
        icon: MapPin,
        title: "Prime Locations",
        description: "Our accommodations are situated in prime locations, close to major colleges and universities.",
    },
    {
        icon: DollarSign,
        title: "Transparent Pricing",
        description: "No hidden costs. What you see is what you pay. We believe in complete transparency.",
    },
    {
        icon: Sparkles,
        title: "AI-Powered Matching",
        description: "Find the perfect roommate with our advanced AI algorithm that matches you based on lifestyle.",
    },
]

const hostelFeatures = [
    "24/7 Security",
    "High-Speed WiFi",
    "Laundry Facilities",
    "Study Areas"
]

const messFeatures = [
    "Hygienic Preparation",
    "Multiple Cuisines",
    "Flexible Meal Plans",
    "Affordable Pricing"
]

const roommateFeatures = [
    "AI-Powered Algorithm",
    "Lifestyle & Habit Matching",
    "Personality & Interest Alignment",
    "Safe & Verified Profiles"
]

const steps = [
    {
        step: "1",
        title: "Search & Filter",
        description: "Use our intelligent search to find accommodations by location, price, and amenities.",
    },
    {
        step: "2",
        title: "Review & Compare",
        description: "Browse detailed photos, read authentic student reviews, and compare your top choices.",
    },
    {
        step: "3",
        title: "Book & Move In",
        description: "Secure your booking with our safe payment system and get ready for your new home.",
    },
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
            <Link href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Features
            </Link>
            <Link href="#how-it-works" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              How it Works
            </Link>
            <Link href="/auth" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Login
            </Link>
            <Link href="/auth">
                <Button className="bg-gradient-to-r from-green-500 to-teal-400 text-white rounded-full px-6">
                    Get Started
                </Button>
            </Link>
          </nav>
          <div className="md:hidden">
            <Link href="/auth">
                <Button variant="outline">
                    Get Started
                </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative w-full pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
             <div className="absolute inset-0 z-0 opacity-50">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-green-300 to-teal-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-float"></div>
                <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-gradient-to-br from-teal-300 to-green-300 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-float animation-delay-3000"></div>
                <div className="absolute -bottom-10 -left-20 w-80 h-80 bg-gradient-to-br from-green-300 to-teal-300 rounded-full mix-blend-multiply filter blur-2xl opacity-10 animate-float animation-delay-6000"></div>
            </div>
             <Image 
                src="https://picsum.photos/seed/hero-bg/1800/1000"
                alt="Happy students studying together"
                fill
                className="object-cover opacity-10"
                data-ai-hint="happy students studying"
             />
            <div className="absolute inset-0 z-0 bg-black/50">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
            </div>
            <div className="container relative z-10 px-4 md:px-6">
                <div className="flex flex-col items-center text-center space-y-6">
                    <div className="inline-block rounded-full bg-secondary px-4 py-2 text-sm">
                        <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 text-green-600" />
                            <span className="font-medium">Trusted by 10,000+ Students</span>
                        </div>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-foreground">
                        Find Your Perfect <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-400">
                        Student Home
                        </span>
                    </h1>
                    <p className="max-w-[700px] text-muted-foreground md:text-lg">
                        Discover verified hostels and delicious mess options in your new city. Safe, affordable, and student-friendly accommodations designed for your success.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link href="/auth">
                            <Button size="lg" className="bg-gradient-to-r from-green-500 to-teal-400 text-white rounded-full px-8">
                                Start Your Journey <ArrowRight className="ml-2 h-4 w-4"/>
                            </Button>
                        </Link>
                        <Link href="#">
                            <Button size="lg" variant="outline" className="rounded-full px-8">List Your Property</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>

        <section className="w-full pb-12 md:pb-24 lg:pb-32">
            <div className="container px-4 md:px-6">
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
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-secondary/50">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">
                            Why Students Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-400">NestEase</span>
                        </h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            We understand the challenges of finding the perfect accommodation in a new city.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-2 mt-12">
                    {features.map((feature, index) => (
                        <Card key={index} className="bg-background shadow-md hover:shadow-lg transition-shadow">
                            <CardHeader className="flex-row items-center gap-4">
                                <div className="p-3 bg-gradient-to-r from-green-100 to-teal-100 rounded-lg">
                                    <feature.icon className="w-6 h-6 text-green-600"/>
                                </div>
                                <CardTitle className="text-xl">{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">{feature.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
        
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">Everything you need</h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        From comfortable hostels to delicious mess food and the perfect roommate - we've got your student life covered.
                    </p>
                </div>
            </div>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-hostel-card p-8 rounded-xl">
                    <h3 className="text-2xl font-bold">Student Hostels</h3>
                    <p className="mt-4 text-muted-foreground">Comfortable, secure, and affordable hostel accommodations with all essential amenities.</p>
                    <ul className="mt-6 space-y-3">
                        {hostelFeatures.map((feature) => (
                            <li key={feature} className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-blue-500"/>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-mess-card p-8 rounded-xl">
                    <h3 className="text-2xl font-bold">Mess Services</h3>
                    <p className="mt-4 text-muted-foreground">Nutritious, home-style meals that remind you of home.</p>
                     <ul className="mt-6 space-y-3">
                        {messFeatures.map((feature) => (
                            <li key={feature} className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-lime-600"/>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div className="bg-roommate-card p-8 rounded-xl md:col-span-2 lg:col-span-1">
                    <h3 className="text-2xl font-bold">Roommate Matching</h3>
                    <p className="mt-4 text-muted-foreground">Our AI-powered tool helps you find compatible roommates based on your lifestyle and preferences.</p>
                     <ul className="mt-6 space-y-3">
                        {roommateFeatures.map((feature) => (
                            <li key={feature} className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-purple-500"/>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-secondary/50">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">Simple Steps to Your New Home</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            Getting started is easy - just follow these three simple steps
                        </p>
                    </div>
                </div>
                <div className="relative mt-20">
                    <div className="absolute top-8 left-0 right-0 h-0.5 bg-gray-200 hidden md:block"></div>
                    <div className="relative grid grid-cols-1 md:grid-cols-3 gap-16">
                        {steps.map((step, index) => (
                            <div key={step.title} className="flex flex-col items-center text-center">
                                <div className="relative mb-4">
                                     <div className="absolute -top-12 flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-teal-500 text-white shadow-lg">
                                        <span className="text-3xl font-bold">{step.step}</span>
                                    </div>
                                </div>
                                <h3 className="mt-12 text-2xl font-bold">{step.title}</h3>
                                <p className="mt-2 text-muted-foreground">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>

      </main>

       <footer className="py-6 w-full border-t">
        <div className="container px-4 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
             <p className="text-sm text-muted-foreground">&copy; 2024 NestEase. All rights reserved.</p>
             <nav className="flex gap-4 sm:gap-6">
                <Link href="#" className="text-sm hover:underline underline-offset-4" prefetch={false}>
                    Terms of Service
                </Link>
                <Link href="#" className="text-sm hover:underline underline-offset-4" prefetch={false}>
                    Privacy
                </Link>
             </nav>
        </div>
      </footer>
    </div>
  )
}

    