"use client"

import Link from "next/link"
import * as React from "react"
import { ChevronRight, Star, Heart } from "lucide-react"
import Image from "next/image"

import { Badge } from "@/components/ui/badge"
import { SiteHeader } from "@/components/site-header"
import { hostels as localHostels } from "@/lib/data"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, limit } from "firebase/firestore"
import { Hostel } from "@/lib/types"

export default function WelcomePage() {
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

  const getSafeImage = (url?: string) => {
    if (!url || url.includes('cloudinary.com') || url === "" || !url.startsWith('http')) {
      return "https://placehold.co/600x400?text=Student+Nest";
    }
    return url;
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-6 lg:px-20 py-12">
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
      </main>
    </div>
  )
}
