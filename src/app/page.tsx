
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
  Sparkles,
  Tag,
  Share,
  Wifi,
  Shield,
  Zap,
  Coffee,
  Calendar,
  Flag,
  User,
  ShieldCheck,
  Building,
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
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogClose
} from "@/components/ui/dialog"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { hostels, messes } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

const categories = [
  { icon: HomeIcon, label: "Hostel", isNew: false },
  { icon: Utensils, label: "Messes", isNew: true },
  { icon: Briefcase, label: "Services", isNew: true },
]

// --- Detailed View Components ---

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      <Star className="w-3.5 h-3.5 text-foreground fill-foreground" />
      <span className="text-sm font-bold text-foreground">{rating.toFixed(1)}</span>
    </div>
  )
}

function ReservationCard({ hostel }: { hostel: Hostel }) {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleReserve = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !db) return;
        setIsSubmitting(true);
        
        const bookingData = { 
            studentUid: String(user.uid), 
            studentName: String(user.displayName || user.email || "Student User"), 
            ownerUid: String(hostel.ownerUid || user.uid),
            hostelId: Number(hostel.id), 
            hostelName: String(hostel.name), 
            status: 'pending', 
            price: Number(hostel.price), 
            moveInDate: "2026-04-03", 
            duration: "1 Year", 
            preferences: {
                cleanliness: "Very important",
                noiseLevel: "Moderate",
                studyHabits: "Strict",
                interests: "Reading",
                sleepSchedule: "Early bird",
            }, 
            createdAt: new Date().toISOString() 
        };

        addDoc(collection(db, "bookings"), bookingData)
            .then(() => {
                toast({ title: "Reservation Sent!", description: "Live tracking active on dashboard." });
            })
            .catch(async () => {
                const error = new FirestorePermissionError({ path: 'bookings', operation: 'create', requestResourceData: bookingData });
                errorEmitter.emit('permission-error', error);
            })
            .finally(() => setIsSubmitting(false));
    };

    return (
        <Card className="sticky top-24 shadow-2xl border-border rounded-2xl overflow-hidden bg-card">
            <CardHeader className="p-6 pb-2">
                <div className="flex justify-between items-baseline">
                    <p className="text-2xl font-black text-foreground tracking-tighter">₹{hostel.price.toLocaleString()}</p>
                    <span className="text-sm font-medium text-muted-foreground">/ month</span>
                </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 border rounded-xl overflow-hidden border-border/60">
                    <div className="p-3 border-r border-b space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Move-in</Label>
                        <Input type="date" defaultValue="2026-04-03" className="h-6 border-none p-0 focus-visible:ring-0 text-xs font-medium" />
                    </div>
                    <div className="p-3 border-b space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Duration</Label>
                        <Select defaultValue="1 Year">
                            <SelectTrigger className="h-6 border-none p-0 focus:ring-0 text-xs font-medium shadow-none"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="6 Months">6 Months</SelectItem><SelectItem value="1 Year">1 Year</SelectItem></SelectContent>
                        </Select>
                    </div>
                    <div className="col-span-2 p-3 space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Guests</Label>
                        <Select defaultValue="1 guest">
                            <SelectTrigger className="h-6 border-none p-0 focus:ring-0 text-xs font-medium shadow-none"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="1 guest">1 guest</SelectItem><SelectItem value="2 guests">2 guests (shared)</SelectItem></SelectContent>
                        </Select>
                    </div>
                </div>
                <Button className="w-full h-12 text-md font-bold bg-[#FF385C] hover:bg-[#FF385C]/90 text-white rounded-lg shadow-sm" onClick={handleReserve} disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Reserve"}
                </Button>
                <p className="text-center text-xs text-muted-foreground font-medium">You won't be charged yet</p>
            </CardContent>
            <CardFooter className="p-6 pt-0 border-t bg-muted/5">
                <div className="w-full space-y-3 pt-4">
                    <div className="flex justify-between text-sm">
                        <span className="underline text-muted-foreground">Service fee</span>
                        <span>₹0</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-base">
                        <span>Total</span>
                        <span>₹{hostel.price.toLocaleString()}</span>
                    </div>
                </div>
            </CardFooter>
        </Card>
    );
}

function HostelDetailsDialog({ hostel, trigger }: { hostel: Hostel, trigger: React.ReactNode }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent className="max-w-[1120px] max-h-[95vh] p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
                <ScrollArea className="h-full">
                    <div className="p-6 sm:p-10 lg:p-12 space-y-8">
                        <div className="flex flex-col gap-2">
                            <h2 className="text-3xl font-black font-headline text-foreground tracking-tight">{hostel.name}</h2>
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-2 text-sm font-bold text-foreground underline decoration-2">
                                    <div className="flex items-center gap-1">
                                        <Star className="w-3.5 h-3.5 fill-foreground" />
                                        <span>{hostel.rating}</span>
                                    </div>
                                    <span>·</span>
                                    <span>{hostel.area}, Nagpur</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Button variant="ghost" size="sm" className="font-bold underline"><Share className="h-4 w-4 mr-2" /> Share</Button>
                                    <Button variant="ghost" size="sm" className="font-bold underline"><Heart className="h-4 w-4 mr-2" /> Save</Button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[400px] sm:h-[500px] w-full rounded-2xl overflow-hidden relative">
                            <div className="col-span-2 row-span-2 relative">
                                <Image src={placeholderImages.grid[0]} fill className="object-cover" alt="H1" />
                            </div>
                            {placeholderImages.grid.slice(1, 5).map((src, i) => (
                                <div key={i} className="relative">
                                    <Image src={src} fill className="object-cover" alt={`H${i+2}`} />
                                </div>
                            ))}
                            <Button variant="secondary" size="sm" className="absolute bottom-6 right-6 font-bold bg-white border border-black shadow-md rounded-lg">Show all photos</Button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 pb-20">
                            <div className="lg:col-span-7 space-y-8">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black text-foreground">Entire room in {hostel.area}, Nagpur</h3>
                                    <p className="text-base text-foreground font-medium">1 guest · 1 bedroom · 1 bed · shared bath</p>
                                </div>

                                <div className="flex items-center gap-4 py-4 border-b">
                                    <Avatar className="h-12 w-12 border">
                                        <AvatarFallback className="bg-muted font-bold">OS</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-base font-black">Hosted by Student Nest</p>
                                        <p className="text-sm text-muted-foreground font-medium">Verified Owner · 3 years hosting</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <Zap className="h-6 w-6 mt-1 text-foreground" />
                                        <div>
                                            <p className="font-black text-base text-foreground">Designed for staying cool</p>
                                            <p className="text-sm text-muted-foreground font-medium">Beat the heat with modern AC and ventilation.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <ShieldCheck className="h-6 w-6 mt-1 text-foreground" />
                                        <div>
                                            <p className="font-black text-base text-foreground">Self check-in</p>
                                            <p className="text-sm text-muted-foreground font-medium">Check in with the building staff any time.</p>
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <p className="text-base text-foreground font-medium leading-relaxed">
                                        Step in and take a break in this minimalist and stylish home, surrounded by the serenity of Nagpur. Perfect for students looking for a focused study environment.
                                    </p>
                                </div>

                                <Separator />

                                <div className="space-y-6">
                                    <h3 className="text-2xl font-black text-foreground">What this place offers</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                                        <div className="flex items-center gap-4 font-medium"><Wifi className="h-5 w-5 text-muted-foreground" /> <span>High speed Wifi</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Shield className="h-5 w-5 text-muted-foreground" /> <span>24/7 Security</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Coffee className="h-5 w-5 text-muted-foreground" /> <span>Mess included</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Building className="h-5 w-5 text-muted-foreground" /> <span>Library access</span></div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-5 relative">
                                <ReservationCard hostel={hostel} />
                            </div>
                        </div>
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

// --- Page ---

export default function WelcomePage() {
  const [activeCategory, setActiveCategory] = React.useState("Hostel");

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full bg-background border-b shadow-sm">
        <div className="container mx-auto px-6 lg:px-20 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5 text-[#FF385C]">
            <Bird className="h-8 w-8 stroke-[3px]" />
            <h1 className="text-xl font-black tracking-tighter hidden md:block">studentnest</h1>
          </Link>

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
            <Link href="/login" className="hidden lg:block text-sm font-bold hover:bg-muted px-4 py-3 rounded-full transition-colors">
              Become an owner
            </Link>
            <button className="p-3 hover:bg-muted rounded-full transition-colors hidden sm:block">
              <Globe className="h-4 w-4" />
            </button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-1.5 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-card">
                  <Menu className="h-4 w-4" />
                  <div className="h-8 w-8 rounded-full bg-muted-foreground flex items-center justify-center overflow-hidden border">
                    <UserIcon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-xl mt-2 p-2 shadow-2xl bg-card border-none">
                <DropdownMenuItem className="py-2.5 font-medium rounded-lg cursor-pointer">
                  <Link href="#" className="w-full flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" /> Help Centre
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="py-2.5 font-bold rounded-lg cursor-pointer" asChild>
                  <Link href="/login">Become an owner</Link>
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

        <div className="container mx-auto px-6 lg:px-20 pb-6 pt-2 flex justify-center">
          <div className="w-full max-w-3xl flex items-center border rounded-full shadow-lg bg-card hover:bg-muted/50 transition-colors cursor-pointer group">
            <div className="flex-[1.5] px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest">Where</p>
              <p className="text-sm text-muted-foreground font-medium">Search Nagpur</p>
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
              <div className="bg-[#FF385C] p-3 rounded-full text-white shadow-sm group-hover:scale-105 transition-transform">
                <Search className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 lg:px-20 py-12">
        {activeCategory === "Hostel" && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                Popular hostels in Nagpur <ChevronRight className="h-5 w-5 mt-1" />
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
              {hostels.slice(0, 10).map((hostel) => (
                <HostelDetailsDialog 
                    key={hostel.id} 
                    hostel={hostel} 
                    trigger={
                        <div className="group cursor-pointer">
                            <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-muted border border-border/50">
                                <Image 
                                    src={placeholderImages.hostel?.src || "https://picsum.photos/seed/hostel/600/600"} 
                                    alt={hostel.name} 
                                    fill 
                                    className="object-cover group-hover:scale-105 transition-transform duration-700" 
                                />
                                <div className="absolute top-3 left-3">
                                    <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                                        Guest favourite
                                    </Badge>
                                </div>
                                <button className="absolute top-3 right-3 text-white drop-shadow-lg hover:scale-110 transition-transform">
                                    <Heart className="h-6 w-6 stroke-[2px] opacity-90 fill-black/20" />
                                </button>
                            </div>
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-sm truncate pr-2">{hostel.name}</h3>
                                <div className="flex items-center gap-1 shrink-0">
                                    <Star className="h-3 w-3 fill-foreground" />
                                    <span className="text-xs font-medium">{hostel.rating}</span>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground font-medium">{hostel.area}, Nagpur</p>
                            <p className="text-sm mt-1">
                                <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                                <span className="text-muted-foreground font-medium"> /month</span>
                            </p>
                        </div>
                    }
                />
              ))}
            </div>
          </section>
        )}

        {activeCategory === "Messes" && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                Available next month in Nagpur <ChevronRight className="h-5 w-5 mt-1" />
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
              {messes.slice(0, 10).map((mess) => (
                <div key={mess.id} className="group cursor-pointer">
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-muted border border-border/50">
                    <Image 
                      src={placeholderImages.mess?.src || "https://picsum.photos/seed/mess/600/600"} 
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
                      <Heart className="h-6 w-6 stroke-[2px] opacity-90 fill-black/20" />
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
                    <span className="text-muted-foreground font-medium"> /month</span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeCategory === "Services" && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="bg-muted/20 rounded-3xl p-12 flex flex-col md:flex-row items-center gap-12 border border-primary/5">
              <div className="flex-1 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[10px] font-black uppercase tracking-widest">
                  <Sparkles className="h-3 w-3" /> Smart Matching
                </div>
                <h2 className="text-4xl font-black tracking-tight">Your perfect roommate is one match away.</h2>
                <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-md">Our AI analysis habits, college, and social preferences to find the best co-living partner for your student journey.</p>
                <Button size="lg" className="rounded-full font-black px-10 h-14 shadow-xl bg-primary text-white hover:bg-primary/90" asChild>
                  <Link href="/roommate-finder">Try Smart Matcher</Link>
                </Button>
              </div>
              <div className="flex-1 relative aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border">
                <Image 
                  src={placeholderImages.community?.src || "https://picsum.photos/seed/community/800/600"} 
                  alt="Community" 
                  fill 
                  className="object-cover" 
                />
              </div>
            </div>
          </section>
        )}

        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-white text-foreground px-6 py-3 rounded-full shadow-2xl border flex items-center gap-3">
            <div className="p-1.5 bg-primary rounded-full">
              <Tag className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">Prices include all service fees</span>
          </div>
        </div>
      </main>

      <footer className="bg-[#F7F7F7] border-t py-16">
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
              <li><Link href="/login" className="hover:underline">List your hostel</Link></li>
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
