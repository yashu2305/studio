
"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { 
  Search, 
  Star, 
  MapPin, 
  Sparkles, 
  Heart
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardTitle 
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import placeholderImages from "@/app/lib/placeholder-images.json"

function LocalHostelCard({ hostel }: { hostel: Hostel }) {
  return (
    <Link href={`/hostels/${hostel.id}`} className="flex flex-col overflow-hidden border-none shadow-none group bg-transparent cursor-pointer">
        <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted">
            <Image 
                src={placeholderImages.hostel.src} 
                alt={hostel.name} 
                fill 
                className="object-cover group-hover:scale-105 transition-transform duration-700" 
            />
            <div className="absolute top-3 left-3">
                <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                    Guest favourite
                </Badge>
            </div>
            <button className="absolute top-3 right-3 text-white drop-shadow-lg hover:scale-110 transition-transform" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                <Heart className={`h-6 w-6 stroke-[2px] ${hostel.isFavorited ? 'fill-primary stroke-primary' : 'fill-black/20'}`} />
            </button>
        </div>
        <CardContent className="p-0 flex-grow">
            <div className="flex justify-between items-start">
                <CardTitle className="text-sm font-bold truncate pr-2 text-foreground">{hostel.name}</CardTitle>
                <div className="flex items-center gap-1 shrink-0">
                    <Star className="h-3 w-3 fill-foreground" />
                    <span className="text-xs font-medium">{hostel.rating}</span>
                </div>
            </div>
            <CardDescription className="text-sm text-muted-foreground font-medium">{hostel.area}, Nagpur</CardDescription>
            <p className="text-sm mt-1 text-foreground">
                <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                <span className="text-muted-foreground font-medium"> /month</span>
            </p>
        </CardContent>
    </Link>
  )
}

export default function HostelSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [filtered, setFiltered] = React.useState(localHostels);

  React.useEffect(() => {
    const timer = setTimeout(() => {
        const lower = searchTerm.toLowerCase();
        setFiltered(localHostels.filter(h => 
            h.name.toLowerCase().includes(lower) || h.area.toLowerCase().includes(lower)
        ));
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] bg-background">
        <header className="px-6 sm:px-10 lg:px-20 py-8 border-b bg-card">
            <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black text-foreground tracking-tight">Discover Your Nest</h1>
                    <p className="text-muted-foreground text-sm font-medium">Find premium hostels and PGs across Nagpur.</p>
                </div>
                <div className="relative w-full max-w-md">
                    <Input 
                        placeholder="Search areas or property names..." 
                        className="pl-12 h-12 rounded-full border-border shadow-md focus:ring-primary/20 bg-background" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>
        </header>
        <main className="flex-1 overflow-y-auto px-6 sm:px-10 lg:px-20 py-12">
            <div className="max-w-[1120px] mx-auto">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-black flex items-center gap-3">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Showing {filtered.length} Properties
                    </h2>
                </div>
                {filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
                        {filtered.map((hostel) => <LocalHostelCard key={hostel.id} hostel={hostel} />)}
                    </div>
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
