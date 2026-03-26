
"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { 
  Search, 
  Star, 
  Sparkles, 
  Heart,
  Filter,
  Bird,
  Cloud
} from "lucide-react"
import { 
  CardContent, 
  CardDescription, 
  CardTitle 
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase"
import { collection, query } from "firebase/firestore"
import placeholders from "@/app/lib/placeholder-images.json"

function HostelCard({ hostel }: { hostel: Hostel }) {
  const displayId = hostel.id || hostel.name;
  // STRICT REAL PHOTO PRIORITY: If Cloudinary photos exist, use the first one immediately.
  const hasRealPhotos = hostel.photos && hostel.photos.length > 0;
  const mainImage = hasRealPhotos ? hostel.photos![0] : (hostel.imageUrl || placeholders.hostel.src);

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
            <div className="absolute top-3 left-3 flex flex-col gap-2">
                {hasRealPhotos && (
                    <Badge className="bg-primary text-white font-black text-[8px] uppercase py-1 px-2 rounded-sm flex items-center gap-1 shadow-xl">
                        <Cloud className="h-2.5 w-2.5" /> Real Cloud Image
                    </Badge>
                )}
                <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                    Guest favourite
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
  const [searchTerm, setSearchTerm] = React.useState("");
  const [visibleCount, setVisibleCount] = React.useState(20);
  const db = useFirestore()
  const { user } = useUser()

  const hostelsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "hostels"))
  }, [db])

  const { data: dbHostels } = useCollection<Hostel>(hostelsQuery)

  const allHostels = React.useMemo(() => {
    // REAL DATA PRIORITY: Put Cloudinary-backed listings from Firestore at the absolute top.
    const combined = [...(dbHostels || []), ...localHostels]
    
    if (!searchTerm) return combined
    
    const lower = searchTerm.toLowerCase()
    return combined.filter(h => 
        h.name.toLowerCase().includes(lower) || 
        (h.area && h.area.toLowerCase().includes(lower)) ||
        (h.city && h.city.toLowerCase().includes(lower)) ||
        (h.address && h.address.toLowerCase().includes(lower))
    )
  }, [dbHostels, searchTerm])

  const displayedHostels = allHostels.slice(0, visibleCount);

  return (
    <div className="flex flex-col min-h-screen bg-white">
        <header className="px-6 sm:px-10 lg:px-20 py-8 border-b bg-white">
            <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8">
                <div className="flex flex-col gap-4">
                    {!user && (
                        <Link href="/" className="flex items-center gap-2 text-primary w-fit hover:opacity-80 transition-opacity mb-4">
                            <Bird className="h-6 w-6 stroke-[3px]" />
                            <span className="text-lg font-black tracking-tighter text-foreground uppercase">nesteasy</span>
                        </Link>
                    )}
                    <div className="space-y-1">
                        <h1 className="text-3xl font-black text-foreground tracking-tight leading-none">Discover Your Nest</h1>
                        <p className="text-muted-foreground text-sm font-medium">Find premium hostels and PGs across {allHostels.length} locations in Nagpur.</p>
                    </div>
                </div>
                <div className="relative w-full max-w-md">
                    <Input 
                        placeholder="Search areas or property names..." 
                        className="pl-12 h-12 rounded-full border-border shadow-md focus:ring-primary/20 bg-white text-foreground" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>
        </header>
        <main className="flex-1 px-6 sm:px-10 lg:px-20 py-12 bg-white">
            <div className="max-w-[1120px] mx-auto">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-black flex items-center gap-3 text-foreground">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Showing {allHostels.length} Properties
                    </h2>
                    <Button variant="outline" className="rounded-xl font-bold hidden sm:flex">
                        <Filter className="mr-2 h-4 w-4" /> Filters
                    </Button>
                </div>
                
                {displayedHostels.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
                            {displayedHostels.map((hostel) => <HostelCard key={String(hostel.id || hostel.name)} hostel={hostel} />)}
                        </div>
                        {visibleCount < allHostels.length && (
                            <div className="mt-20 flex justify-center">
                                <Button 
                                    onClick={() => setVisibleCount(prev => prev + 40)}
                                    className="h-12 px-12 rounded-xl font-black text-sm uppercase tracking-widest shadow-xl"
                                >
                                    Load More Properties
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed rounded-3xl">
                        <Search className="h-16 w-16 text-muted-foreground/20 mb-4" />
                        <p className="text-lg font-bold text-muted-foreground">No matches found</p>
                        <p className="text-muted-foreground text-xs mt-1">Try expanding your search criteria.</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  )
}
