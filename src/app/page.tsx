"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GraduationCap, ArrowRight, Star, Shield, MapPin, DollarSign, Sparkles, Home, UtensilsCrossed, CheckCircle2 } from "lucide-react"
import { Logo } from "@/components/logo"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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

        <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary/50">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">
                            Why Students Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-400">StudentStay</span>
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
            <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 px-4 md:px-6">
                <div className="bg-hostel-card p-8 rounded-xl">
                    <h3 className="text-2xl font-bold">Comfortable, secure, and affordable hostel accommodations with all essential amenities.</h3>
                    <p className="mt-4 text-muted-foreground">From single rooms to shared spaces, find what fits your budget and lifestyle.</p>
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
                    <h3 className="text-2xl font-bold">Nutritious, home-style meals that remind you of home.</h3>
                    <p className="mt-4 text-muted-foreground">Choose from various mess options with different cuisines and meal plans to suit your taste and budget.</p>
                     <ul className="mt-6 space-y-3">
                        {messFeatures.map((feature) => (
                            <li key={feature} className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-lime-600"/>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">Everything You Need</h2>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed mt-4">
              From comfortable hostels to delicious mess food - we've got your student life covered
            </p>
            <div className="mx-auto mt-12 grid max-w-4xl gap-8 sm:grid-cols-2">
              <Link href="/hostel-search">
                <Card className="h-full transform transition-transform duration-300 hover:-translate-y-2 hover:shadow-2xl">
                  <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                    <div className="mb-4 rounded-lg bg-teal-100 p-4">
                      <Home className="h-8 w-8 text-teal-600" />
                    </div>
                    <h3 className="text-2xl font-bold">Student Hostels</h3>
                    <p className="mt-2 text-muted-foreground">
                      Comfortable, secure, and affordable hostels.
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/messes">
                <Card className="h-full transform transition-transform duration-300 hover:-translate-y-2 hover:shadow-2xl">
                  <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                    <div className="mb-4 rounded-lg bg-green-100 p-4">
                      <UtensilsCrossed className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-2xl font-bold">Mess Services</h3>
                    <p className="mt-2 text-muted-foreground">
                      Nutritious, home-style meals that remind you of home.
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
        </section>
      </main>

       <footer className="py-6 w-full border-t">
        <div className="container px-4 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
             <p className="text-sm text-muted-foreground">&copy; 2024 StudentStay. All rights reserved.</p>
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
