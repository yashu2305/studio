
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import { 
  Star, 
  Share, 
  Heart, 
  Wifi, 
  Shield, 
  Coffee, 
  ShieldCheck, 
  Building, 
  ArrowLeft,
  MessageCircle,
  Loader2,
  Zap
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardFooter,
  CardDescription,
  CardTitle
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { collection, addDoc, doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import Link from "next/link"
import placeholders from "@/app/lib/placeholder-images.json"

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
        senderId: String(user.uid), 
        senderName: String(user.displayName || user.email || "Student User"), 
        ownerId: String(hostel.ownerUid || "demo-owner-id"),
        hostelId: String(hostel.id || 0), 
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
        <Button variant="outline" className="w-full mt-4 h-11 font-bold rounded-xl border-border">
            <MessageCircle className="mr-2 h-4 w-4" /> Contact Owner
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
            <DialogTitle className="font-headline text-primary">Quick Inquiry</DialogTitle>
            <DialogDescription>Direct message for {hostel.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSendMessage} className="space-y-4 pt-4">
            <Textarea 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                className="min-h-[100px] rounded-xl"
                placeholder="Ask about availability or amenities..."
                required 
            />
            <Button type="submit" disabled={isSending} className="w-full h-11 font-bold bg-primary text-white">
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Inquiry"}
            </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ReservationCard({ hostel }: { hostel: Hostel }) {
    const { user } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    const handleReserve = () => {
        if (!user) {
            toast({ title: "Sign in required", description: "Please log in to reserve a room." });
            router.push("/login");
            return;
        }
        router.push(`/book/${hostel.id}`);
    };

    return (
        <Card className="sticky top-24 shadow-2xl border-border rounded-3xl overflow-hidden bg-card border-t-0">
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
                        <Input type="date" defaultValue="2026-04-03" className="h-6 border-none p-0 focus-visible:ring-0 text-xs font-medium bg-transparent" />
                    </div>
                    <div className="p-3 border-b space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Duration</Label>
                        <Select defaultValue="1 Year">
                            <SelectTrigger className="h-6 border-none p-0 focus:ring-0 text-xs font-medium shadow-none bg-transparent"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="6 Months">6 Months</SelectItem><SelectItem value="1 Year">1 Year</SelectItem></SelectContent>
                        </Select>
                    </div>
                    <div className="col-span-2 p-3 space-y-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-foreground">Room Type</Label>
                        <Select defaultValue="Single Room">
                            <SelectTrigger className="h-6 border-none p-0 focus:ring-0 text-xs font-medium shadow-none bg-transparent"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Single Room">Single Room</SelectItem>
                                <SelectItem value="Shared Room">Shared Room</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <Button className="w-full h-12 text-md font-black bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg transition-transform active:scale-[0.98]" onClick={handleReserve}>
                    Reserve Now
                </Button>
                <p className="text-center text-xs text-muted-foreground font-medium">You won't be charged yet</p>
                
                <ContactOwnerDialog hostel={hostel} />
            </CardContent>
            <CardFooter className="p-6 pt-0 border-t bg-muted/5">
                <div className="w-full space-y-3 pt-4">
                    <div className="flex justify-between text-sm">
                        <span className="underline text-muted-foreground cursor-help">Student Service fee</span>
                        <span className="text-green-600 font-black uppercase text-[10px] tracking-widest">Waived</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-black text-lg tracking-tight text-primary">
                        <span>Total</span>
                        <span>₹{hostel.price.toLocaleString()}</span>
                    </div>
                </div>
            </CardFooter>
        </Card>
    );
}

export default function HostelPage() {
    const { id } = useParams();
    const db = useFirestore();
    
    // Prioritize DB results to ensure newly uploaded images are shown
    const docRef = useMemoFirebase(() => {
        if (!db || !id) return null;
        // Don't search DB if ID looks like a local one
        if (String(id).startsWith('local-')) return null;
        return doc(db, "hostels", String(id));
    }, [db, id]);

    const { data: dbHostel, isLoading } = useDoc<Hostel>(docRef);
    const localHostel = localHostels.find(h => String(h.id) === String(id));

    // Priority: Firestore Data > Local Simulation Data
    const hostel = dbHostel || localHostel;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 bg-white">
                <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing property details...</p>
            </div>
        );
    }

    if (!hostel) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 bg-white">
                <h1 className="text-2xl font-black text-primary font-headline">Nest not found</h1>
                <Link href="/hostel-search">
                    <Button variant="outline" className="rounded-xl font-bold">Back to search</Button>
                </Link>
            </div>
        );
    }

    const DEMO_IMAGE = placeholders.hostel.src;
    // Collect all valid images, prioritizing the 'photos' array from Cloudinary
    const photos = Array.from(new Set([
        ...(hostel.photos || []),
        hostel.imageUrl,
        DEMO_IMAGE
    ])).filter(Boolean) as string[];

    return (
        <div className="min-h-screen bg-white pb-20">
            <header className="sticky top-0 z-50 w-full bg-white border-b h-20 flex items-center px-6 lg:px-20 justify-between">
                <Link href="/hostel-search" className="flex items-center gap-1.5 text-primary group">
                    <div className="p-2 group-hover:bg-primary/5 rounded-full transition-colors">
                        <ArrowLeft className="h-5 w-5" />
                    </div>
                    <span className="font-black text-sm uppercase tracking-widest">Back to nests</span>
                </Link>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" className="font-bold underline rounded-xl"><Share className="h-4 w-4 mr-2" /> Share</Button>
                    <Button variant="ghost" size="sm" className="font-bold underline rounded-xl"><Heart className="h-4 w-4 mr-2" /> Save</Button>
                </div>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-10 max-w-[1120px]">
                <div className="space-y-4 mb-8">
                    <h1 className="text-4xl font-black font-headline text-foreground tracking-tight leading-none">{hostel.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-black uppercase tracking-widest text-muted-foreground">
                        <div className="flex items-center gap-1 text-foreground">
                            <Star className="w-3.5 h-3.5 fill-foreground" />
                            <span>{hostel.rating?.toFixed(1) || 5.0} Verified</span>
                        </div>
                        <span>·</span>
                        <span className="underline text-primary cursor-pointer">{hostel.area || "Dharampeth"}, Nagpur</span>
                    </div>
                </div>

                {/* Main Gallery */}
                <div className="grid grid-cols-4 grid-rows-2 gap-3 h-[400px] sm:h-[550px] w-full rounded-[2rem] overflow-hidden relative mb-12 shadow-2xl bg-muted border-4 border-white">
                    <div className="col-span-2 row-span-2 relative bg-muted/50">
                        <Image src={photos[0] || DEMO_IMAGE} alt={hostel.name} fill className="object-cover" priority />
                    </div>
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="relative bg-muted/30 overflow-hidden">
                            <Image src={photos[i] || photos[0] || DEMO_IMAGE} alt={`${hostel.name} ${i}`} fill className="object-cover hover:scale-105 transition-transform duration-700" />
                        </div>
                    ))}
                    <Button variant="secondary" size="sm" className="absolute bottom-6 right-6 font-black bg-white/95 text-xs uppercase tracking-widest border shadow-xl rounded-xl px-6 h-10">Show all photos</Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
                    <div className="lg:col-span-7 space-y-12">
                        <div className="space-y-2">
                            <h2 className="text-3xl font-black text-foreground tracking-tight">Accommodation in {hostel.area || "Nagpur"}</h2>
                            <p className="text-base text-muted-foreground font-medium uppercase tracking-wider text-xs">
                                {hostel.type} · 1 student · shared amenities
                            </p>
                        </div>

                        <div className="flex items-center gap-6 py-8 border-y border-border/50">
                            <Avatar className="h-14 w-14 border-2 border-primary/5 shadow-md">
                                <AvatarFallback className="bg-primary/5 font-black text-primary text-xl">SN</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-lg font-black text-primary">Hosted by Nest Easy Owner</p>
                                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Verified Identity · Superhost</p>
                            </div>
                        </div>

                        <div className="space-y-10">
                            <div className="flex gap-6">
                                <div className="p-3 bg-muted/20 rounded-2xl h-fit">
                                    <Zap className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-lg text-foreground tracking-tight">Student-First Design</p>
                                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">Equipped with 100Mbps Wi-Fi and ergonomic study desks in every room.</p>
                                </div>
                            </div>
                            <div className="flex gap-6">
                                <div className="p-3 bg-muted/20 rounded-2xl h-fit">
                                    <ShieldCheck className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-lg text-foreground tracking-tight">Enterprise Security</p>
                                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">Features biometric entry systems and 24/7 on-site warden supervision.</p>
                                </div>
                            </div>
                        </div>

                        <Separator className="opacity-50" />

                        <div className="space-y-6">
                            <h3 className="text-2xl font-black text-foreground tracking-tight">About this nest</h3>
                            <p className="text-base text-muted-foreground font-medium leading-relaxed bg-muted/5 p-6 rounded-3xl border border-primary/5 italic">
                                "{hostel.description || "Experience premium student living. This property has been curated to provide a stress-free relocation experience, focusing on safety, connectivity, and proximity to major campuses."}"
                            </p>
                        </div>

                        <Separator className="opacity-50" />

                        <div className="space-y-8">
                            <h3 className="text-2xl font-black text-foreground tracking-tight">Essential Amenities</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
                                {[
                                    { icon: Wifi, label: "Campus Fiber Wi-Fi" },
                                    { icon: Shield, label: "24/7 Armed Security" },
                                    { icon: Coffee, label: "Integrated Mess Plan" },
                                    { icon: Building, label: "Library & Common Area" }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4 font-bold text-muted-foreground">
                                        <div className="p-2 bg-muted/30 rounded-lg">
                                            <item.icon className="h-5 w-5 text-primary" />
                                        </div>
                                        <span className="text-sm uppercase tracking-widest">{item.label}</span>
                                    </div>
                                ))}
                            </div>
                            <Button variant="outline" className="w-full sm:w-auto h-12 rounded-xl font-black px-10 border-border">Show all amenities</Button>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <ReservationCard hostel={hostel} />
                    </div>
                </div>
            </main>
        </div>
    );
}
