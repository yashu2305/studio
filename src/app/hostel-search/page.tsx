"use client"

import * as React from "react"
import Image from "next/image"
import { 
  Search, 
  Star, 
  MessageCircle, 
  MapPin, 
  Loader2, 
  Sparkles, 
  ChevronRight,
  ShieldCheck,
  Building,
  Share,
  Heart,
  Wifi,
  Shield,
  Zap,
  Coffee,
  Calendar,
  Flag,
  User
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogClose
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, doc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import placeholderImages from "@/app/lib/placeholder-images.json"

// --- Components ---

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      <Star className="w-3.5 h-3.5 text-foreground fill-foreground" />
      <span className="text-sm font-bold text-foreground">{rating.toFixed(1)}</span>
    </div>
  )
}

function ContactOwnerDialog({ hostel }: { hostel: Hostel }) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [message, setMessage] = React.useState(`Hi! I'm interested in ${hostel.name}.`);
  const [isSending, setIsSending] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    setIsSending(true);
    
    const inquiryData = { 
        senderUid: String(user.uid), 
        senderName: String(user.displayName || user.email || "Student User"), 
        ownerUid: String(hostel.ownerUid || user.uid),
        hostelId: Number(hostel.id), 
        hostelName: String(hostel.name), 
        message: String(message), 
        createdAt: new Date().toISOString() 
    };

    addDoc(collection(db, "inquiries"), inquiryData)
        .then(() => { 
            toast({ title: "Message Sent", description: "Expect a reply shortly!" }); 
            setOpen(false);
        })
        .catch(async () => {
            const error = new FirestorePermissionError({ path: 'inquiries', operation: 'create', requestResourceData: inquiryData });
            errorEmitter.emit('permission-error', error);
        })
        .finally(() => setIsSending(false));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1 h-9">
            <MessageCircle className="mr-2 h-4 w-4" /> 
            Contact
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
            <DialogTitle className="font-headline">Quick Inquiry</DialogTitle>
            <DialogDescription>Direct message for {hostel.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSendMessage} className="space-y-4 pt-4">
            <Textarea 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                className="min-h-[100px]"
                required 
            />
            <Button type="submit" disabled={isSending} className="w-full">
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Inquiry"}
            </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ReservationCard({ hostel }: { hostel: Hostel }) {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [formData, setFormData] = React.useState({ 
        moveInDate: "2026-04-03", 
        duration: "1 Year", 
        guests: "1 guest"
    });

    const handleReserve = () => {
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
            moveInDate: String(formData.moveInDate), 
            duration: String(formData.duration), 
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
                        <Input type="date" value={formData.moveInDate} className="h-6 border-none p-0 focus-visible:ring-0 text-xs font-medium" onChange={e => setFormData({...formData, moveInDate: e.target.value})}/>
                    </div>
                    <div className="p-3 border-b space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Duration</Label>
                        <Select value={formData.duration} onValueChange={v => setFormData({...formData, duration: v})}>
                            <SelectTrigger className="h-6 border-none p-0 focus:ring-0 text-xs font-medium shadow-none"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="6 Months">6 Months</SelectItem><SelectItem value="1 Year">1 Year</SelectItem></SelectContent>
                        </Select>
                    </div>
                    <div className="col-span-2 p-3 space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Guests</Label>
                        <Select value={formData.guests} onValueChange={v => setFormData({...formData, guests: v})}>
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

function HostelDetailsDialog({ hostel }: { hostel: Hostel }) {
    const [open, setOpen] = React.useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="flex-1 h-9 shadow-sm">View Details</Button>
            </DialogTrigger>
            <DialogContent className="max-w-[1120px] max-h-[95vh] p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
                <ScrollArea className="h-full">
                    <div className="p-6 sm:p-10 lg:p-12 space-y-8">
                        {/* Header */}
                        <div className="flex flex-col gap-2">
                            <h2 className="text-3xl font-black font-headline text-foreground tracking-tight">{hostel.name}</h2>
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-2 text-sm font-bold text-foreground underline decoration-2">
                                    <StarRating rating={hostel.rating} />
                                    <span>·</span>
                                    <span>{hostel.area}, Nagpur</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Button variant="ghost" size="sm" className="font-bold underline"><Share className="h-4 w-4 mr-2" /> Share</Button>
                                    <Button variant="ghost" size="sm" className="font-bold underline"><Heart className="h-4 w-4 mr-2" /> Save</Button>
                                </div>
                            </div>
                        </div>

                        {/* Photo Grid */}
                        <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[400px] sm:h-[500px] w-full rounded-2xl overflow-hidden relative">
                            <div className="col-span-2 row-span-2 relative">
                                <Image src={placeholderImages.grid[0]} fill className="object-cover" alt="H1" data-ai-hint="white interior" />
                            </div>
                            <div className="relative">
                                <Image src={placeholderImages.grid[1]} fill className="object-cover" alt="H2" data-ai-hint="white interior" />
                            </div>
                            <div className="relative">
                                <Image src={placeholderImages.grid[2]} fill className="object-cover" alt="H3" data-ai-hint="white interior" />
                            </div>
                            <div className="relative">
                                <Image src={placeholderImages.grid[3]} fill className="object-cover" alt="H4" data-ai-hint="white interior" />
                            </div>
                            <div className="relative">
                                <Image src={placeholderImages.grid[4]} fill className="object-cover" alt="H5" data-ai-hint="white interior" />
                            </div>
                            <Button variant="secondary" size="sm" className="absolute bottom-6 right-6 font-bold bg-white border border-black shadow-md rounded-lg">Show all photos</Button>
                        </div>

                        {/* Main Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 pb-20">
                            {/* Content Column */}
                            <div className="lg:col-span-7 space-y-8">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black text-foreground">Entire room in {hostel.area}, Nagpur</h3>
                                    <p className="text-base text-foreground font-medium">1 guest · 1 bedroom · 1 bed · shared bath</p>
                                </div>

                                {hostel.rating > 4.5 && (
                                    <div className="p-6 border rounded-2xl flex items-center justify-between border-border/60">
                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col items-center">
                                                <Badge className="bg-[#FF385C] font-black text-[10px] mb-1">GUEST</Badge>
                                                <Badge variant="outline" className="text-[10px] font-black border-black">FAVOURITE</Badge>
                                            </div>
                                            <div className="h-10 w-[1px] bg-border mx-2" />
                                            <p className="text-xs font-bold leading-tight max-w-[180px]">One of the most loved homes on Student Nest, according to guests.</p>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="text-center">
                                                <p className="text-xl font-black">{hostel.rating}</p>
                                                <div className="flex gap-0.5"><Star className="h-2 w-2 fill-foreground"/><Star className="h-2 w-2 fill-foreground"/><Star className="h-2 w-2 fill-foreground"/><Star className="h-2 w-2 fill-foreground"/><Star className="h-2 w-2 fill-foreground"/></div>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xl font-black">21</p>
                                                <p className="text-[10px] font-black underline">Reviews</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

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
                                    <div className="flex gap-4">
                                        <Building className="h-6 w-6 mt-1 text-foreground" />
                                        <div>
                                            <p className="font-black text-base text-foreground">Peace and quiet</p>
                                            <p className="text-sm text-muted-foreground font-medium">Guests say this home is in a quiet area.</p>
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <p className="text-base text-foreground font-medium leading-relaxed">
                                        Step in and take a break in this minimalist and stylish home, surrounded by the serenity of Nagpur. Perfect for students looking for a focused study environment.
                                    </p>
                                    <Button variant="link" className="p-0 h-auto font-black text-foreground underline text-base">Show more <ChevronRight className="ml-1 h-4 w-4" /></Button>
                                </div>

                                <Separator />

                                <div className="space-y-6">
                                    <h3 className="text-2xl font-black text-foreground">What this place offers</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                                        <div className="flex items-center gap-4 font-medium"><Wifi className="h-5 w-5 text-muted-foreground" /> <span>High speed Wifi</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Shield className="h-5 w-5 text-muted-foreground" /> <span>24/7 Security</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Coffee className="h-5 w-5 text-muted-foreground" /> <span>Mess included</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Building className="h-5 w-5 text-muted-foreground" /> <span>Library access</span></div>
                                        <div className="flex items-center gap-4 font-medium"><Calendar className="h-5 w-5 text-muted-foreground" /> <span>Flexible stay</span></div>
                                        <div className="flex items-center gap-4 font-medium"><User className="h-5 w-5 text-muted-foreground" /> <span>Laundry service</span></div>
                                    </div>
                                    <Button variant="outline" className="h-12 px-6 font-black rounded-lg border-black">Show all 24 amenities</Button>
                                </div>
                            </div>

                            {/* Reservation Column */}
                            <div className="lg:col-span-5 relative">
                                <ReservationCard hostel={hostel} />
                                <p className="text-center mt-6 text-sm font-bold text-muted-foreground flex items-center justify-center gap-2 cursor-pointer hover:underline">
                                    <Flag className="h-4 w-4" /> Report this listing
                                </p>
                            </div>
                        </div>
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

function LocalHostelCard({ hostel, index }: { hostel: Hostel, index: number }) {
  return (
    <Card className="flex flex-col overflow-hidden border-none shadow-none group bg-transparent">
      <div className="relative aspect-square rounded-2xl overflow-hidden mb-3 bg-muted">
        <Image 
            src={placeholderImages.hostel.src} 
            alt={hostel.name} 
            fill 
            className="object-cover group-hover:scale-105 transition-transform duration-700" 
            data-ai-hint={placeholderImages.hostel.hint}
        />
        <div className="absolute top-3 left-3">
            <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
                Guest favourite
            </Badge>
        </div>
        <button className="absolute top-3 right-3 text-white drop-shadow-lg hover:scale-110 transition-transform">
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
      <CardFooter className="p-0 mt-3 flex gap-3">
        <ContactOwnerDialog hostel={hostel} />
        <HostelDetailsDialog hostel={hostel} />
      </CardFooter>
    </Card>
  )
}

// --- Page ---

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
                        {filtered.map((hostel, index) => <LocalHostelCard key={hostel.id} hostel={hostel} index={index} />)}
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