"use client"

import Link from "next/link"
import Image from "next/image"
import * as React from "react"
import { 
  Search, 
  Globe, 
  Menu, 
  User as UserIcon, 
  Heart, 
  Star, 
  ChevronRight, 
  Bird,
  Home as HomeIcon,
  Utensils,
  Briefcase
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { hostels, messes } from "@/lib/data"
import placeholderImages from "@/app/lib/placeholder-images.json"

const categories = [
  { icon: HomeIcon, label: "Homes", active: true },
  { icon: Utensils, label: "Messes", active: false },
  { icon: Briefcase, label: "Services", active: false },
]

export default function WelcomePage() {
  const [activeCategory, setActiveCategory] = React.useState("Homes");

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* --- Airbnb Style Header --- */}
      <header className="sticky top-0 z-50 w-full bg-background border-b shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-primary">
            <Bird className="h-8 w-8" />
            <h1 className="text-xl font-black tracking-tighter hidden md:block">studentnest</h1>
          </Link>

          {/* Center Tabs */}
          <nav className="flex items-center gap-8">
            {categories.map((cat) => (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(cat.label)}
                className={`flex flex-col items-center gap-1 transition-all group relative pb-2 ${
                  activeCategory === cat.label ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <cat.icon className="h-5 w-5" />
                <span className="text-xs font-medium">{cat.label}</span>
                {activeCategory === cat.label && (
                  <div className="absolute bottom-0 w-8 h-[2px] bg-foreground" />
                )}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden lg:block text-sm font-semibold hover:bg-muted p-3 rounded-full transition-colors">
              Become an owner
            </Link>
            <button className="p-3 hover:bg-muted rounded-full transition-colors hidden sm:block">
              <Globe className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3 p-2 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-card">
              <Menu className="h-4 w-4" />
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>

        {/* --- Floating Search Bar --- */}
        <div className="container mx-auto px-6 pb-6 pt-2 flex justify-center">
          <div className="w-full max-w-3xl flex items-center border rounded-full shadow-lg bg-card hover:bg-muted/50 transition-colors cursor-pointer group">
            <div className="flex-1 px-8 py-3 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">Where</p>
              <p className="text-sm text-muted-foreground">Search destinations</p>
            </div>
            <div className="flex-1 px-8 py-3 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">When</p>
              <p className="text-sm text-muted-foreground">Add dates</p>
            </div>
            <div className="flex-1 px-8 py-3 flex items-center justify-between text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest">Who</p>
                <p className="text-sm text-muted-foreground">Add guests</p>
              </div>
              <div className="bg-primary p-3 rounded-full text-primary-foreground shadow-sm group-hover:scale-105 transition-transform">
                <Search className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-12">
        {/* --- Hero / Category Section --- */}
        <section className="mb-16">
          <div className="relative w-full aspect-[21/9] rounded-3xl overflow-hidden mb-12 shadow-2xl">
            <Image 
              src={placeholderImages.hero.src} 
              alt={placeholderImages.hero.alt} 
              fill 
              className="object-cover" 
              data-ai-hint="student accommodation"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center p-12">
              <div className="max-w-md space-y-4">
                <Badge className="bg-primary text-primary-foreground font-black uppercase tracking-widest text-[10px] px-3 py-1">New Listings</Badge>
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-none">Find your perfect student nest in Nagpur.</h2>
                <p className="text-white/80 font-medium">Safe, affordable, and vetted student housing at your fingertips.</p>
                <Button size="lg" className="h-12 px-8 font-black rounded-full shadow-xl" asChild>
                  <Link href="/hostel-search">Start Searching</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* --- Listing Section 1 --- */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black tracking-tight">Popular homes in Nagpur</h2>
            <Link href="/hostel-search" className="group flex items-center gap-1 text-sm font-bold">
              View all <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hostels.slice(0, 4).map((hostel, index) => (
              <div key={hostel.id} className="group cursor-pointer">
                <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted shadow-sm">
                  <Image 
                    src={`https://picsum.photos/seed/h${index + 10}/600/600`} 
                    alt={hostel.name} 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-500" 
                    data-ai-hint="bedroom interior"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="secondary" className="bg-white/95 text-foreground font-black text-[10px] border-none shadow-sm px-2">
                      Guest favourite
                    </Badge>
                  </div>
                  <button className="absolute top-3 right-3 text-white/80 hover:text-white transition-colors">
                    <Heart className="h-6 w-6 stroke-[2px] drop-shadow-md" />
                  </button>
                </div>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm truncate pr-2">{hostel.name}</h3>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-foreground" />
                    <span className="text-xs font-medium">{hostel.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{hostel.area}, Nagpur</p>
                <p className="text-sm mt-1">
                  <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                  <span className="text-muted-foreground font-medium"> /month</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* --- Listing Section 2 --- */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black tracking-tight">Mess services near you</h2>
            <Link href="/messes" className="group flex items-center gap-1 text-sm font-bold">
              View all <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {messes.slice(0, 4).map((mess, index) => (
              <div key={mess.id} className="group cursor-pointer">
                <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted shadow-sm">
                  <Image 
                    src={`https://picsum.photos/seed/m${index + 20}/600/600`} 
                    alt={mess.name} 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-500" 
                    data-ai-hint="indian thali"
                  />
                  <button className="absolute top-3 right-3 text-white/80 hover:text-white transition-colors">
                    <Heart className="h-6 w-6 stroke-[2px] drop-shadow-md" />
                  </button>
                </div>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm truncate pr-2">{mess.name}</h3>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-foreground" />
                    <span className="text-xs font-medium">{mess.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{mess.distance}km away</p>
                <p className="text-sm mt-1">
                  <span className="font-black">₹{mess.price.toLocaleString()}</span>
                  <span className="text-muted-foreground font-medium"> /month</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* --- Community Section --- */}
        <section className="mb-16">
          <div className="bg-muted/20 rounded-3xl p-12 flex flex-col md:flex-row items-center gap-12 border border-primary/5">
            <div className="flex-1 space-y-6">
              <h2 className="text-4xl font-black tracking-tight">Meet your next roommate.</h2>
              <p className="text-muted-foreground font-medium">Our AI-powered matcher connects you with students sharing your habits and college. From VNIT to JIT, we've got you covered.</p>
              <Button size="lg" className="rounded-full font-black px-10 h-12 shadow-xl" asChild>
                <Link href="/roommate-finder">Try Smart Matcher</Link>
              </Button>
            </div>
            <div className="flex-1 relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-2xl">
              <Image 
                src={placeholderImages.community.src} 
                alt={placeholderImages.community.alt} 
                fill 
                className="object-cover" 
                data-ai-hint="students study"
              />
            </div>
          </div>
        </section>

        {/* Floating Fee Badge */}
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-white text-foreground px-6 py-3 rounded-full shadow-2xl border flex items-center gap-3">
            <div className="p-1 bg-primary/10 rounded-lg">
              <ChevronRight className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-bold">Prices include all service fees</span>
          </div>
        </div>
      </main>

      <footer className="bg-muted/30 border-t py-12 mt-12">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest">Support</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="#" className="hover:underline">Help Centre</Link></li>
              <li><Link href="#" className="hover:underline">Safety information</Link></li>
              <li><Link href="#" className="hover:underline">Cancellation options</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest">Community</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="/roommate-finder" className="hover:underline">Roommate Finder</Link></li>
              <li><Link href="#" className="hover:underline">Peer Community</Link></li>
              <li><Link href="#" className="hover:underline">Student Events</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest">Hosting</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="/login" className="hover:underline">List your hostel</Link></li>
              <li><Link href="#" className="hover:underline">Owner resources</Link></li>
              <li><Link href="#" className="hover:underline">Trust & Safety</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest">About</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="#" className="hover:underline">Our Mission</Link></li>
              <li><Link href="#" className="hover:underline">Nagpur Student Life</Link></li>
              <li><Link href="#" className="hover:underline">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-6 mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
          <p>© 2024 Student Nest Nagpur · Privacy · Terms · Sitemap</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 cursor-pointer hover:underline"><Globe className="h-3 w-3"/> English (IN)</div>
            <div className="flex items-center gap-2 cursor-pointer hover:underline">₹ INR</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
