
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
  Tag,
  Loader2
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
import { hostels as localHostels, messes } from "@/lib/data"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, limit, orderBy } from "firebase/firestore"
import { Hostel } from "@/lib/types"

const categories = [
  { icon: HomeIcon, label: "Hostel", isNew: false },
  { icon: Utensils, label: "Messes", isNew: true },
  { icon: Briefcase, label: "Services", isNew: true },
]

export default function WelcomePage() {
  const [activeCategory, setActiveCategory] = React.useState("Hostel");
  const db = useFirestore()

  const hostelsQuery = useMemoFirebase(() => {
    if (!db) return null
    // Order by createdAt descending to show newest first
    return query(collection(db, "hostels"), orderBy("createdAt", "desc"), limit(20))
  }, [db])

  const { data: dbHostels, isLoading: hostelsLoading } = useCollection<Hostel>(hostelsQuery)

  const displayHostels = React.useMemo(() => {
    // Real DB hostels first, then local demo data
    const combined = [...(dbHostels || []), ...localHostels]
    return combined.slice(0, 15)
  }, [dbHostels])

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Airbnb Style Top Header */}
      <header className="sticky top-0 z-50 w-full bg-white border-b">
        <div className="container mx-auto px-6 lg:px-20 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5 text-primary">
            <Bird className="h-8 w-8 stroke-[3px]" />
            <h1 className="text-xl font-black tracking-tighter hidden md:block">nesteasy</h1>
          </Link>

          {/* Category Navigation */}
          <nav className="flex items-center gap-8">
            {categories.map((cat) => (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(cat.label)}
                className={`flex flex-col items-center gap-1.5 transition-all group relative pb-2 ${
                  activeCategory === cat.label ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat.isNew && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase bg-muted px-1 rounded-sm text-foreground tracking-tighter">NEW</span>
                )}
                <cat.icon className="h-5 w-5" />
                <span className="text-xs font-bold tracking-tight">{cat.label}</span>
                {activeCategory === cat.label && (
                  <div className="absolute -bottom-2 left-0 w-full h-[2px] bg-foreground" />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/become-a-host" className="hidden lg:block text-sm font-bold hover:bg-muted px-4 py-3 rounded-full transition-colors">
              Become an owner
            </Link>
            <button className="p-3 hover:bg-muted rounded-full transition-colors hidden sm:block">
              <Globe className="h-4 w-4" />
            </button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-1.5 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-white">
                  <Menu className="h-4 w-4" />
                  <div className="h-8 w-8 rounded-full bg-muted-foreground flex items-center justify-center overflow-hidden border">
                    <UserIcon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-xl mt-2 p-2 shadow-2xl bg-white border-none">
                <DropdownMenuItem className="py-2.5 font-medium rounded-lg cursor-pointer">
                  <Link href="#" className="w-full flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" /> Help Centre
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="py-2.5 font-bold rounded-lg cursor-pointer" asChild>
                  <Link href="/become-a-host">Become an owner</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="py-2.5 rounded-lg cursor-pointer">
                  <Link href="#" className="w-full">Find a co-host</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="py-2.5 font-medium rounded-lg cursor-pointer" asChild>
                  <Link href="/login">Log in or sign up</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Pill Search Bar */}
        <div className="container mx-auto px-6 lg:px-20 pb-6 pt-2 flex justify-center">
          <Link href="/hostel-search" className="w-full max-w-3xl flex items-center border rounded-full shadow-md bg-white hover:bg-muted/30 transition-colors cursor-pointer group">
            <div className="flex-[1.5] px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">Where</p>
              <p className="text-sm text-muted-foreground font-medium">Search Nagpur destinations</p>
            </div>
            <div className="flex-1 px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">When</p>
              <p className="text-sm text-muted-foreground font-medium">Add dates</p>
            </div>
            <div className="flex-1 px-8 py-3.5 flex items-center justify-between text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest">Who</p>
                <p className="text-sm text-muted-foreground font-medium">Add roommates</p>
              </div>
              <div className="bg-primary p-3 rounded-full text-white shadow-sm group-hover:scale-105 transition-transform">
                <Search className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-6 lg:px-20 py-12">
        {activeCategory === "Hostel" && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                Popular homes in Nagpur <ChevronRight className="h-5 w-5 mt-1" />
              </h2>
            </div>
            
            {hostelsLoading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
                {displayHostels.map((hostel) => {
                    const imageUrl = (hostel.imageUrl && hostel.imageUrl.length > 0) 
                        ? hostel.imageUrl 
                        : (hostel.photos && hostel.photos.length > 0) 
                            ? hostel.photos[0] 
                            : placeholderImages.hostel.src;

                    const displayId = hostel.id || hostel.name;

                    return (
                        <Link key={String(displayId)} href={`/hostels/${displayId}`} className="group cursor-pointer">
                            <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-muted border-none shadow-none">
                                <Image 
                                    src={imageUrl} 
                                    alt={hostel.name} 
                                    fill 
                                    className="object-cover group-hover:scale-105 transition-transform duration-700" 
                                />
                                <div className="absolute top-3 left-3">
                                    <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                                        Guest favourite
                                    </Badge>
                                </div>
                                <button className="absolute top-3 right-3 text-white drop-shadow-lg hover:scale-110 transition-transform" onClick={(e) => e.preventDefault()}>
                                    <Heart className={`h-6 w-6 stroke-[2px] opacity-90 ${hostel.isFavorited ? 'fill-primary stroke-primary' : 'fill-black/20'}`} />
                                </button>
                            </div>
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-sm truncate pr-2">{hostel.name}</h3>
                                <div className="flex items-center gap-1 shrink-0">
                                    <Star className="h-3 w-3 fill-foreground" />
                                    <span className="text-xs font-medium">{hostel.rating || 5.0}</span>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground font-medium">{hostel.area || 'Nagpur'}, Nagpur</p>
                            <p className="text-sm mt-1">
                                <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                                <span className="text-muted-foreground font-medium"> per month</span>
                            </p>
                        </Link>
                    )
                })}
                </div>
            )}
          </section>
        )}

        {activeCategory === "Messes" && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                Available meal services in Nagpur <ChevronRight className="h-5 w-5 mt-1" />
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
              {messes.slice(0, 10).map((mess) => (
                <Link key={mess.id} href="/messes" className="group cursor-pointer">
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-muted border-none">
                    <Image 
                      src={placeholderImages.mess.src} 
                      alt={mess.name} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                        Guest favourite
                      </Badge>
                    </div>
                    <button className="absolute top-3 right-3 text-white drop-shadow-lg">
                      <Heart className={`h-6 w-6 stroke-[2px] opacity-90 ${mess.isFavorited ? 'fill-primary stroke-primary' : 'fill-black/20'}`} />
                    </button>
                  </div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sm truncate pr-2">{mess.name}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <Star className="h-3 w-3 fill-foreground" />
                      <span className="text-xs font-medium">{mess.rating}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{mess.distance}km away</p>
                  <p className="text-sm mt-1">
                    <span className="font-black">₹{mess.price.toLocaleString()}</span>
                    <span className="text-muted-foreground font-medium"> per month</span>
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Floating Price Tooltip */}
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-white text-foreground px-6 py-3 rounded-full shadow-2xl border flex items-center gap-3">
            <div className="p-1.5 bg-primary rounded-full">
              <Tag className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">Prices include all service fees</span>
          </div>
        </div>
      </main>

      {/* Clean Airbnb Footer */}
      <footer className="bg-white border-t py-16">
        <div className="container mx-auto px-6 lg:px-20 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <h4 className="text-sm font-bold">Support</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="#" className="hover:underline">Help Centre</Link></li>
              <li><Link href="#" className="hover:underline">Safety information</Link></li>
              <li><Link href="#" className="hover:underline">Cancellation options</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold">Community</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="/roommate-finder" className="hover:underline">Roommate Finder</Link></li>
              <li><Link href="#" className="hover:underline">Peer Community</Link></li>
              <li><Link href="#" className="hover:underline">Student Events</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold">Hosting</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="/become-a-host" className="hover:underline">List your hostel</Link></li>
              <li><Link href="#" className="hover:underline">Owner resources</Link></li>
              <li><Link href="#" className="hover:underline">Trust & Safety</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold">About</h4>
            <ul className="text-sm space-y-3 text-muted-foreground font-medium">
              <li><Link href="#" className="hover:underline">Our Mission</Link></li>
              <li><Link href="#" className="hover:underline">Nagpur Student Life</Link></li>
              <li><Link href="#" className="hover:underline">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-6 lg:px-20 mt-16 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-muted-foreground uppercase tracking-tight">
          <p>© 2024 Nest Easy Nagpur · Privacy · Terms · Sitemap</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 cursor-pointer hover:underline text-foreground"><Globe className="h-4 w-4"/> English (IN)</div>
            <div className="flex items-center gap-2 cursor-pointer hover:underline text-foreground">₹ INR</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
