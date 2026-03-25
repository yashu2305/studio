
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
  Zap,
  Layout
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
            <Button type="submit" disabled={isSending} className="w-full h-11 font-bold">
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
                <Button className="w-full h-12 text-md font-bold bg-primary hover:bg-primary/90 text-white rounded-lg shadow-sm" onClick={handleReserve}>
                    Reserve
                </Button>
                <p className="text-center text-xs text-muted-foreground font-medium">You won't be charged yet</p>
                
                <ContactOwnerDialog hostel={hostel} />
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

export default function HostelPage() {
    const { id } = useParams();
    const db = useFirestore();
    
    const localHostel = localHostels.find(h => String(h.id) === String(id));
    
    const docRef = useMemoFirebase(() => {
        if (!db || localHostel || !id) return null;
        return doc(db, "hostels", String(id));
    }, [db, id, localHostel]);

    const { data: dbHostel, isLoading } = useDoc<Hostel>(docRef);

    const hostel = localHostel || dbHostel;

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
                <h1 className="text-2xl font-bold">Hostel not found</h1>
                <Link href="/">
                    <Button variant="outline">Back to search</Button>
                </Link>
            </div>
        );
    }

    const photos = hostel.photos && hostel.photos.length > 0 ? hostel.photos : [hostel.imageUrl].filter(Boolean);

    return (
        <div className="min-h-screen bg-white pb-20">
            <header className="sticky top-0 z-50 w-full bg-white border-b h-20 flex items-center px-6 lg:px-20 justify-between">
                <Link href="/" className="flex items-center gap-1.5 text-primary">
                    <ArrowLeft className="h-5 w-5" />
                    <span className="font-bold text-sm">Back to homes</span>
                </Link>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" className="font-bold underline"><Share className="h-4 w-4 mr-2" /> Share</Button>
                    <Button variant="ghost" size="sm" className="font-bold underline"><Heart className="h-4 w-4 mr-2" /> Save</Button>
                </div>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-10 max-w-[1120px]">
                <div className="space-y-4 mb-8">
                    <h1 className="text-3xl font-black font-headline text-foreground tracking-tight">{hostel.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-foreground">
                        <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-foreground" />
                            <span>{hostel.rating?.toFixed(1) || 5.0}</span>
                        </div>
                        <span>·</span>
                        <span className="underline">{hostel.area || "Dharampeth"}, {hostel.city || "Nagpur"}</span>
                    </div>
                </div>

                {/* Main Gallery */}
                <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[400px] sm:h-[500px] w-full rounded-2xl overflow-hidden relative mb-12 shadow-md bg-muted">
                    {photos.length > 0 ? (
                        <>
                            <div className="col-span-2 row-span-2 relative bg-muted/50 border border-border/50">
                                <Image src={photos[0]} alt={hostel.name} fill className="object-cover" />
                            </div>
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="relative bg-muted/30 border border-border/50 overflow-hidden">
                                    {photos[i] ? (
                                        <Image src={photos[i]} alt={`${hostel.name} ${i}`} fill className="object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ImageIcon className="h-8 w-8 text-muted-foreground/10" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </>
                    ) : (
                        <div className="col-span-4 row-span-2 flex items-center justify-center">
                            <Building className="h-24 w-24 text-muted-foreground/20" />
                        </div>
                    )}
                    <Button variant="secondary" size="sm" className="absolute bottom-6 right-6 font-bold bg-white border border-black shadow-md rounded-lg px-4">Portfolio Mode</Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
                    <div className="lg:col-span-7 space-y-8">
                        <div className="space-y-1">
                            <h2 className="text-2xl font-black text-foreground">Room in {hostel.area || "Nagpur"}</h2>
                            <p className="text-base text-foreground font-medium">1 student · 1 private room · 1 bed · shared bath</p>
                        </div>

                        <div className="flex items-center gap-4 py-6 border-y">
                            <Avatar className="h-12 w-12 border shadow-sm">
                                <AvatarFallback className="bg-muted font-bold text-primary">SN</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-base font-black">Hosted by Nest Easy Owner</p>
                                <p className="text-sm text-muted-foreground font-medium">Verified · Responsive Host</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="flex gap-4">
                                <Zap className="h-6 w-6 mt-1 text-foreground" />
                                <div>
                                    <p className="font-black text-base text-foreground">Designed for student success</p>
                                    <p className="text-sm text-muted-foreground font-medium">High-speed Wi-Fi and dedicated quiet study zones.</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <ShieldCheck className="h-6 w-6 mt-1 text-foreground" />
                                <div>
                                    <p className="font-black text-base text-foreground">Secure & Verified</p>
                                    <p className="text-sm text-muted-foreground font-medium">Biometric entry and 24/7 building security staff.</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <p className="text-base text-foreground font-medium leading-relaxed">
                                {hostel.description || "Experience comfortable living in this stylish and well-located student accommodation. Located in the vibrant area of Nagpur, this property offers everything a modern student needs to excel academically and enjoy their city life."}
                            </p>
                        </div>

                        <Separator />

                        <div className="space-y-6">
                            <h3 className="text-2xl font-black text-foreground">What this place offers</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                                <div className="flex items-center gap-4 font-medium"><Wifi className="h-5 w-5 text-muted-foreground" /> <span>High speed Wifi</span></div>
                                <div className="flex items-center gap-4 font-medium"><Shield className="h-5 w-5 text-muted-foreground" /> <span>24/7 Security</span></div>
                                <div className="flex items-center gap-4 font-medium"><Coffee className="h-5 w-5 text-muted-foreground" /> <span>Mess available</span></div>
                                <div className="flex items-center gap-4 font-medium"><Building className="h-5 w-5 text-muted-foreground" /> <span>Library access</span></div>
                            </div>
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
