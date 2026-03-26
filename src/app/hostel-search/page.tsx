"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { 
  Star, 
  Sparkles, 
  Heart,
  Loader2
} from "lucide-react"
import { 
  CardContent, 
  CardDescription, 
  CardTitle 
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query } from "firebase/firestore"
import { SiteHeader } from "@/components/site-header"

function HostelCard({ hostel }: { hostel: Hostel }) {
  const displayId = hostel.id || hostel.name;
  
  const getSafeImage = (url?: string) => {
    if (!url || url.includes('cloudinary.com') || url === "" || !url.startsWith('http')) {
      return "https://placehold.co/600x400?text=Student+Nest";
    }
    return url;
  };

  const mainImage = getSafeImage(hostel.imageUrl || (hostel.photos && hostel.photos[0]));

  return (
    <Link href={`/hostels/${displayId}`} className="flex flex-col overflow-hidden border-none shadow-none group bg-transparent cursor-pointer animate-in fade-in duration-500">
        <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted flex items-center justify-center">
            <Image 
                src={mainImage} 
                alt={hostel.name} 
                fill 
                className="object-cover group-hover:scale-105 transition-transform duration-700" 
                data-ai-hint="hostel visual"
            />
            <div className="absolute top-3 left-3">
                <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                    Verified Nest
                </Badge>
            </div>
            <button className="absolute top-3 right-3 text-white drop-shadow-lg hover:scale-110 transition-transform" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                <Heart className={`h-6 w-6 stroke-[2px] ${hostel.isFavorited ? 'fill-primary stroke-primary' : 'fill-black/20'}`} />
            </button>
        </div>
        <CardContent className="p-0 flex-grow text-foreground">
            <div className="flex justify-between items-start">
                <CardTitle className="text-sm font-bold truncate pr-2">{hostel.name}</CardTitle>
                <div className="flex items-center gap-1 shrink-0">
                    <Star className="h-3 w-3 fill-foreground" />
                    <span className="text-xs font-medium">{hostel.rating?.toFixed(1) || 5.0}</span>
                </div>
            </div>
            <CardDescription className="text-sm text-muted-foreground font-medium">{hostel.area || 'Nagpur'}, Nagpur</CardDescription>
            <p className="text-sm mt-1">
                <span className="font-black">₹{hostel.price?.toLocaleString() || "N/A"}</span>
                <span className="text-muted-foreground font-medium"> /month</span>
            </p>
        </CardContent>
    </Link>
  )
}

export default function HostelSearchPage() {
  const db = useFirestore()

  const hostelsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "hostels"))
  }, [db])

  const { data: dbHostels, isLoading } = useCollection<Hostel>(hostelsQuery)

  const allHostels = React.useMemo(() => {
    return [...(dbHostels || []), ...localHostels]
  }, [dbHostels])

  return (
    <div className="flex flex-col min-h-screen bg-white">
        <SiteHeader />
        <main className="flex-1 px-6 sm:px-10 lg:px-20 py-12 bg-white">
            <div className="max-w-[1120px] mx-auto">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-black flex items-center gap-3 text-foreground">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Showing {allHostels.length} Student Homes
                    </h2>
                </div>
                
                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                    </div>
                ) : allHostels.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
                        {allHostels.map((hostel) => <HostelCard key={String(hostel.id || hostel.name)} hostel={hostel} />)}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed rounded-[2.5rem]">
                        <p className="text-lg font-bold text-muted-foreground">No matches found in Nagpur</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  )
}
