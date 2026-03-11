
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
  Briefcase,
  Sparkles
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { hostels, messes } from "@/lib/data"
import placeholderImages from "@/app/lib/placeholder-images.json"

const categories = [
  { icon: HomeIcon, label: "Hostel" },
  { icon: Utensils, label: "Messes" },
  { icon: Briefcase, label: "Services" },
]

export default function WelcomePage() {
  const [activeCategory, setActiveCategory] = React.useState("Hostel");

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* --- Airbnb Style Header --- */}
      <header className="sticky top-0 z-50 w-full bg-background border-b shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-[#FF385C]">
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
            <Link href="/login" className="hidden lg:block text-sm font-semibold hover:bg-muted px-4 py-3 rounded-full transition-colors">
              Become an owner
            </Link>
            <button className="p-3 hover:bg-muted rounded-full transition-colors hidden sm:block">
              <Globe className="h-4 w-4" />
            </button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-2 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-card">
                  <Menu className="h-4 w-4" />
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center overflow-hidden border">
                    <UserIcon className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-xl mt-2 p-2 shadow-2xl">
                <DropdownMenuItem className="py-3 font-semibold rounded-lg cursor-pointer" asChild>
                  <Link href="/register">Sign up</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="py-3 rounded-lg cursor-pointer" asChild>
                  <Link href="/login">Log in</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="py-3 rounded-lg cursor-pointer" asChild>
                  <Link href="/login">Become an owner</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="py-3 rounded-lg cursor-pointer">
                  <Link href="#" className="w-full">Help Centre</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* --- Floating Search Bar --- */}
        <div className="container mx-auto px-6 pb-6 pt-2 flex justify-center">
          <div className="w-full max-w-3xl flex items-center border rounded-full shadow-lg bg-card hover:bg-muted/50 transition-colors cursor-pointer group">
            <div className="flex-1 px-8 py-3 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">Where</p>
              <p className="text-sm text-muted-foreground">Search Nagpur</p>
            </div>
            <div className="flex-1 px-8 py-3 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">When</p>
              <p className="text-sm text-muted-foreground">Select move-in</p>
            </div>
            <div className="flex-1 px-8 py-3 flex items-center justify-between text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest">Who</p>
                <p className="text-sm text-muted-foreground">Add roommates</p>
              </div>
              <div className="bg-[#FF385C] p-3 rounded-full text-white shadow-sm group-hover:scale-105 transition-transform">
                <Search className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-12">
        {/* --- Hostel View --- */}
        {activeCategory === "Hostel" && (
          <section className="mb-16 animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight">Popular hostels in Nagpur</h2>
              <Link href="/hostel-search" className="group flex items-center gap-1 text-sm font-bold">
                View all <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {hostels.slice(0, 8).map((hostel) => (
                <div key={hostel.id} className="group cursor-pointer">
                  <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted shadow-sm border">
                    <Image 
                      src={placeholderImages.hostel?.src || "https://picsum.photos/seed/hostel/600/600"} 
                      alt={hostel.name} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500" 
                      data-ai-hint="white background"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant="secondary" className="bg-white/95 text-foreground font-bold text-[10px] uppercase border-none shadow-sm px-2 py-1 rounded-sm">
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
        )}

        {/* --- Mess View --- */}
        {activeCategory === "Messes" && (
          <section className="mb-16 animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight">Available mess services in Nagpur</h2>
              <Link href="/messes" className="group flex items-center gap-1 text-sm font-bold">
                View all <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {messes.slice(0, 8).map((mess) => (
                <div key={mess.id} className="group cursor-pointer">
                  <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted shadow-sm border">
                    <Image 
                      src={placeholderImages.mess?.src || "https://picsum.photos/seed/mess/600/600"} 
                      alt={mess.name} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500" 
                      data-ai-hint="white background"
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
        )}

        {/* --- Services / AI View --- */}
        {(activeCategory === "Services" || activeCategory === "Hostel") && (
          <section className="mb-16 animate-in fade-in duration-500">
            <div className="bg-muted/20 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center gap-12 border border-primary/5">
              <div className="flex-1 space-y-6 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[10px] font-black uppercase tracking-widest">
                  <Sparkles className="h-3 w-3" /> Smart Matching
                </div>
                <h2 className="text-4xl font-black tracking-tight">Meet your next roommate.</h2>
                <p className="text-muted-foreground font-medium text-lg leading-relaxed">Our AI-powered matcher connects you with students sharing your habits and college. From VNIT to JIT, we've got you covered.</p>
                <Button size="lg" className="rounded-full font-black px-10 h-14 shadow-xl bg-black text-white hover:bg-black/90" asChild>
                  <Link href="/roommate-finder">Try Smart Matcher</Link>
                </Button>
              </div>
              <div className="flex-1 relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-2xl border">
                <Image 
                  src={placeholderImages.community?.src || "https://picsum.photos/seed/community/800/600"} 
                  alt={placeholderImages.community?.alt || "Students studying"} 
                  fill 
                  className="object-cover" 
                  data-ai-hint="white background"
                />
              </div>
            </div>
          </section>
        )}

        {/* Floating Fee Badge */}
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-white text-foreground px-6 py-3 rounded-full shadow-2xl border flex items-center gap-3">
            <div className="p-1.5 bg-[#FF385C] rounded-full">
              <div className="h-2 w-2 bg-white rounded-full" />
            </div>
            <span className="text-sm font-bold">Prices include all service fees</span>
          </div>
        </div>
      </main>

      <footer className="bg-[#F7F7F7] border-t py-16">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <h4 className="text-sm font-bold">Support</h4>
            <ul className="text-sm space-y-3 text-muted-foreground">
              <li><Link href="#" className="hover:underline">Help Centre</Link></li>
              <li><Link href="#" className="hover:underline">Safety information</Link></li>
              <li><Link href="#" className="hover:underline">Cancellation options</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold">Community</h4>
            <ul className="text-sm space-y-3 text-muted-foreground">
              <li><Link href="/roommate-finder" className="hover:underline">Roommate Finder</Link></li>
              <li><Link href="#" className="hover:underline">Peer Community</Link></li>
              <li><Link href="#" className="hover:underline">Student Events</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold">Hosting</h4>
            <ul className="text-sm space-y-3 text-muted-foreground">
              <li><Link href="/login" className="hover:underline">List your hostel</Link></li>
              <li><Link href="#" className="hover:underline">Owner resources</Link></li>
              <li><Link href="#" className="hover:underline">Trust & Safety</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold">About</h4>
            <ul className="text-sm space-y-3 text-muted-foreground">
              <li><Link href="#" className="hover:underline">Our Mission</Link></li>
              <li><Link href="#" className="hover:underline">Nagpur Student Life</Link></li>
              <li><Link href="#" className="hover:underline">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-6 mt-16 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
          <p>© 2024 Student Nest Nagpur · Privacy · Terms · Sitemap</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 cursor-pointer hover:underline text-foreground"><Globe className="h-4 w-4"/> English (IN)</div>
            <div className="flex items-center gap-2 cursor-pointer hover:underline text-foreground">₹ INR</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
