"use client"

import Link from "next/link"
import * as React from "react"
import { useRouter } from "next/navigation"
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
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { hostels as localHostels } from "@/lib/data"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, limit } from "firebase/firestore"
import { Hostel } from "@/lib/types"
import placeholders from "@/app/lib/placeholder-images.json"

const categories = [
  { icon: HomeIcon, label: "Hostel", href: "/hostel-search" },
  { icon: Utensils, label: "Messes", href: "/messes" },
  { icon: Briefcase, label: "Services", href: "/services" },
]

export default function WelcomePage() {
  const [activeCategory, setActiveCategory] = React.useState("Hostel");
  const router = useRouter();
  const db = useFirestore()

  const hostelsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "hostels"), limit(20))
  }, [db])

  const { data: dbHostels } = useCollection<Hostel>(hostelsQuery)

  const displayHostels = React.useMemo(() => {
    const combined = [...(dbHostels || []), ...localHostels]
    return combined.slice(0, 20)
  }, [dbHostels])

  const handleCategoryClick = (cat: typeof categories[0]) => {
    setActiveCategory(cat.label);
    if (cat.label !== "Hostel") {
        router.push(cat.href);
    }
  }

  // Safe Image Protocol: Intercepts unauthorized or legacy URLs and uses verified placeholders
  const getSafeImage = (url?: string) => {
    if (!url || url.includes('cloudinary.com') || url === "" || !url.startsWith('http')) {
      return "https://placehold.co/600x400?text=Student+Nest";
    }
    return url;
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <header className="sticky top-0 z-50 w-full bg-white border-b">
        <div className="container mx-auto px-6 lg:px-20 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5 text-primary">
            <Bird className="h-8 w-8 stroke-[3px]" />
            <h1 className="text-xl font-black tracking-tighter hidden md:block text-foreground uppercase">nesteasy</h1>
          </Link>

          <nav className="flex items-center gap-8">
            {categories.map((cat) => (
              <button
                key={cat.label}
                onClick={() => handleCategoryClick(cat)}
                className={`flex flex-col items-center gap-1.5 transition-all group relative pb-2 ${
                  activeCategory === cat.label ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <cat.icon className="h-5 w-5" />
                <span className="text-xs font-bold tracking-tight">{cat.label}</span>
                {activeCategory === cat.label && (
                  <div className="absolute -bottom-2 left-0 w-full h-[2px] bg-foreground" />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/become-a-host" className="hidden lg:block text-sm font-bold hover:bg-muted px-4 py-3 rounded-full transition-colors text-foreground">
              Become an owner
            </Link>
            <button className="p-3 hover:bg-muted rounded-full transition-colors hidden sm:block text-foreground">
              <Globe className="h-4 w-4" />
            </button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-1.5 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-white">
                  <Menu className="h-4 w-4 text-foreground" />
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
                <DropdownMenuSeparator />
                <DropdownMenuItem className="py-2.5 font-medium rounded-lg cursor-pointer" asChild>
                  <Link href="/login">Log in or sign up</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-20 pb-6 pt-2 flex justify-center">
          <Link href="/hostel-search" className="w-full max-w-3xl flex items-center border rounded-full shadow-md bg-white hover:bg-muted/30 transition-colors cursor-pointer group">
            <div className="flex-[1.5] px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">College / Area</p>
              <p className="text-sm text-foreground font-bold">VNIT, JIT, Dharampeth...</p>
              <p className="text-xs text-muted-foreground">Select near your campus</p>
            </div>
            <div className="flex-1 px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">Academic Term</p>
              <p className="text-sm text-foreground font-bold">Move-in Month</p>
              <p className="text-xs text-muted-foreground">Select start date</p>
            </div>
            <div className="flex-1 px-8 py-3.5 flex items-center justify-between text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary">Lifestyle Needs</p>
                <p className="text-sm text-foreground font-bold">Beds, Mess & Roommates</p>
                <p className="text-xs text-muted-foreground">Customize your relocation</p>
              </div>
              <div className="bg-primary p-3 rounded-full text-white shadow-sm group-hover:scale-105 transition-transform">
                <Search className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 lg:px-20 py-12">
        {activeCategory === "Hostel" && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 text-foreground mb-8">
              Popular homes in Nagpur <ChevronRight className="h-5 w-5 mt-1" />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
            {displayHostels.map((hostel) => {
                const displayId = hostel.id || hostel.name;
                const rawImage = hostel.photos?.[0] || hostel.imageUrl;
                const mainImage = getSafeImage(rawImage);
                
                return (
                    <Link key={String(displayId)} href={`/hostels/${displayId}`} className="group cursor-pointer">
                        <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-muted border-none shadow-none flex items-center justify-center">
                            <Image 
                              src={mainImage} 
                              alt={hostel.name} 
                              fill 
                              className="object-cover group-hover:scale-110 transition-transform duration-700" 
                              data-ai-hint="hostel visuals" 
                            />
                            <div className="absolute top-3 left-3">
                                <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">Guest favourite</Badge>
                            </div>
                            <button className="absolute top-3 right-3 text-white drop-shadow-lg" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                                <Heart className={`h-6 w-6 stroke-[2px] ${hostel.isFavorited ? 'fill-primary stroke-primary' : 'fill-black/20'}`} />
                            </button>
                        </div>
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-sm truncate pr-2 text-foreground">{hostel.name}</h3>
                            <div className="flex items-center gap-1 shrink-0">
                                <Star className="h-3 w-3 fill-foreground" />
                                <span className="text-xs font-medium">{hostel.rating || 5.0}</span>
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">{hostel.area || 'Nagpur'}</p>
                        <p className="text-sm mt-1 text-foreground">
                            <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                            <span className="text-muted-foreground font-medium"> / month</span>
                        </p>
                    </Link>
                )
            })}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
