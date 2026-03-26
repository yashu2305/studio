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
  MapPin,
  Trophy,
  ChevronRight,
  Search,
  Sparkles,
  Target,
  Key,
  MessageSquare,
  Compass,
  Tag,
  X
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogClose
} from "@/components/ui/dialog"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { collection, addDoc, doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { useLanguage } from "@/components/language-provider"
import Link from "next/link"
import placeholders from "@/app/lib/placeholder-images.json"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"

const MOCK_REVIEWS = [
    { id: 1, name: "Rahul Deshmukh", date: "August 2024", stayDuration: "1 year on NestEasy", comment: "The best PG in Dharampeth! Very peaceful and the Wi-Fi is blazing fast. Perfect for students. The owner is also very accommodating with study schedules.", rating: 5, avatar: "R" },
    { id: 2, name: "Sneha Kapur", date: "July 2024", stayDuration: "6 months on NestEasy", comment: "Safe and secure. The owner is very helpful. Food from nearby messes is also great. I really felt at home here as a female student.", rating: 4, avatar: "S" },
    { id: 3, name: "Amit Sharma", date: "June 2024", stayDuration: "2 years on NestEasy", comment: "Spacious rooms and clean environment. Highly recommended for VNIT students. It's very close to the campus which saves a lot of travel time.", rating: 5, avatar: "A" },
    { id: 4, name: "Priya V.", date: "May 2024", stayDuration: "3 months on NestEasy", comment: "Excellent facilities. I really like the study area and the balcony view. The cleanliness standards are much higher than other places I've visited.", rating: 5, avatar: "P" }
];

const RATING_METRICS = [
    { label: "Cleanliness", score: 4.9, icon: Sparkles },
    { label: "Accuracy", score: 4.9, icon: Target },
    { label: "Check-in", score: 4.9, icon: Key },
    { label: "Communication", score: 4.9, icon: MessageSquare },
    { label: "Location", score: 4.9, icon: Compass },
    { label: "Value", score: 4.8, icon: Tag },
];

function ReviewDetailsDialog({ children }: { children: React.ReactNode }) {
    const { t } = useLanguage();
    
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-4xl h-[90vh] p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl flex flex-col">
                <div className="flex flex-col h-full bg-white">
                    <header className="p-6 border-b flex items-center justify-end shrink-0">
                        <DialogClose asChild>
                            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8">
                                <X className="h-4 w-4" />
                            </Button>
                        </DialogClose>
                    </header>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <div className="p-8 md:p-12">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                                {/* Left Side: Stats */}
                                <div className="lg:col-span-5 space-y-10">
                                    <div className="text-center space-y-4">
                                        <div className="relative inline-block">
                                            <div className="text-7xl font-black tracking-tighter text-foreground">4.86</div>
                                            <div className="absolute -top-4 -left-8 -right-8 flex justify-between opacity-20">
                                                <Trophy className="h-12 w-12 rotate-[-15deg]" />
                                                <Trophy className="h-12 w-12 rotate-[15deg]" />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <h2 className="text-2xl font-black tracking-tight">{t("guest_favourite")}</h2>
                                            <p className="text-sm text-muted-foreground font-medium max-w-[240px] mx-auto leading-relaxed">
                                                {t("guest_favourite_summary")}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Star Rating Distribution</h3>
                                            <div className="space-y-2">
                                                {[5, 4, 3, 2, 1].map((star) => (
                                                    <div key={star} className="flex items-center gap-4">
                                                        <span className="text-xs font-bold w-3">{star}</span>
                                                        <Progress value={star === 5 ? 95 : star === 4 ? 15 : 2} className="h-1.5 flex-1" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="grid grid-cols-2 gap-y-8">
                                            {RATING_METRICS.map((metric) => (
                                                <div key={metric.label} className="space-y-2">
                                                    <div className="flex items-center justify-between pr-4">
                                                        <span className="text-xs font-bold text-foreground">{metric.label}</span>
                                                        <span className="text-xs font-black">{metric.score}</span>
                                                    </div>
                                                    <metric.icon className="h-5 w-5 text-foreground opacity-80" strokeWidth={1.5} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Reviews Feed */}
                                <div className="lg:col-span-7 space-y-8">
                                    <div className="flex items-center justify-between pb-4 border-b">
                                        <h3 className="text-2xl font-black tracking-tight">83 Reviews</h3>
                                        <div className="relative">
                                            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                            <Input placeholder="Search reviews..." className="pl-10 h-10 rounded-full bg-muted/30 border-none w-48 text-sm focus-visible:ring-primary/20" />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {["Decor", "Hospitality", "Cleanliness", "Indoor spaces", "Quiet", "Host responsiveness"].map(tag => (
                                            <Button key={tag} variant="outline" size="sm" className="rounded-full font-bold text-xs h-8 border-border/60 hover:bg-primary/5 hover:text-primary hover:border-primary/20">
                                                {tag}
                                            </Button>
                                        ))}
                                    </div>

                                    <div className="space-y-12 pt-4">
                                        {MOCK_REVIEWS.map((review) => (
                                            <div key={review.id} className="space-y-4">
                                                <div className="flex items-center gap-4">
                                                    <Avatar className="h-12 w-12 border-2 border-primary/5 shadow-sm">
                                                        <AvatarFallback className="bg-primary/5 text-primary font-black uppercase text-xs">{review.avatar}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-black text-sm text-foreground">{review.name}</p>
                                                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{review.stayDuration}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex gap-0.5">
                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                            <Star key={i} className={`h-2.5 w-2.5 ${i < review.rating ? 'fill-foreground' : 'fill-muted text-muted'}`} />
                                                        ))}
                                                    </div>
                                                    <span className="text-[10px] font-black text-muted-foreground uppercase opacity-50 tracking-tighter">· {review.date}</span>
                                                </div>
                                                <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                                                    "{review.comment}"
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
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
            toast({ title: "Message Sent" }); 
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
    const { t } = useLanguage();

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
            <div className="p-6 pb-2">
                <div className="flex justify-between items-baseline">
                    <p className="text-2xl font-black text-foreground tracking-tighter">₹{hostel.price.toLocaleString()}</p>
                    <span className="text-sm font-medium text-muted-foreground">/ month</span>
                </div>
            </div>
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
                    {t("reserve")}
                </Button>
                <p className="text-center text-xs text-muted-foreground font-medium">Initial application is free</p>
                <ContactOwnerDialog hostel={hostel} />
            </CardContent>
            <CardFooter className="p-6 pt-0 border-t bg-muted/5">
                <div className="w-full space-y-3 pt-4">
                    <div className="flex justify-between text-sm">
                        <span className="underline text-muted-foreground cursor-help">Service fee</span>
                        <span className="text-green-600 font-black uppercase text-[10px] tracking-widest">Waived</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-black text-lg tracking-tight text-primary">
                        <span>Total Monthly</span>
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
    const { t } = useLanguage();
    
    const docRef = useMemoFirebase(() => {
        if (!db || !id || String(id).startsWith('local-')) return null;
        return doc(db, "hostels", String(id));
    }, [db, id]);

    const { data: dbHostel, isLoading } = useDoc<Hostel>(docRef);
    const localHostel = localHostels.find(h => String(h.id) === String(id));
    const hostel = dbHostel || localHostel;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 bg-white">
                <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing property visuals...</p>
            </div>
        );
    }

    if (!hostel) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 bg-white">
                <h1 className="text-2xl font-black text-primary font-headline">Listing not found</h1>
                <Link href="/hostel-search"><Button variant="outline">Return to Hub</Button></Link>
            </div>
        );
    }

    const getSafeImage = (url?: string) => {
        if (!url || url.includes('cloudinary.com')) return placeholders.hostel.src;
        return url;
    };

    const mainImage = getSafeImage(hostel.imageUrl);

    return (
        <div className="min-h-screen bg-white pb-20">
            <header className="sticky top-0 z-50 w-full bg-white border-b h-20 flex items-center px-6 lg:px-20 justify-between shadow-sm">
                <Link href="/hostel-search" className="flex items-center gap-1.5 text-primary group">
                    <div className="p-2 group-hover:bg-primary/5 rounded-full transition-colors">
                        <ArrowLeft className="h-5 w-5" />
                    </div>
                    <span className="font-black text-sm uppercase tracking-widest">Back to Hub</span>
                </Link>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" className="font-bold underline rounded-xl"><Share className="h-4 w-4 mr-2" /> Share</Button>
                    <Button variant="ghost" size="sm" className="font-bold underline rounded-xl"><Heart className="h-4 w-4 mr-2" /> Save</Button>
                </div>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-10 max-w-[1120px]">
                {/* Title & Stats */}
                <div className="space-y-4 mb-8">
                    <h1 className="text-4xl font-black font-headline text-foreground tracking-tight leading-none">{hostel.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-black uppercase tracking-widest text-muted-foreground">
                        <ReviewDetailsDialog>
                            <div className="flex items-center gap-1 text-foreground cursor-pointer hover:underline underline-offset-4">
                                <Star className="w-3.5 h-3.5 fill-foreground" />
                                <span>{hostel.rating?.toFixed(1) || 5.0} · {MOCK_REVIEWS.length} {t("reviews")}</span>
                            </div>
                        </ReviewDetailsDialog>
                        <span>·</span>
                        <div className="flex items-center gap-1 text-primary">
                            <MapPin className="h-3 w-3" />
                            <span className="underline cursor-pointer">{hostel.area || "Nagpur"}</span>
                        </div>
                    </div>
                </div>

                {/* Main Hero Visual */}
                <div className="h-[400px] sm:h-[550px] w-full rounded-[2.5rem] overflow-hidden relative mb-12 shadow-2xl bg-muted border-4 border-white">
                    <Image src={mainImage} alt={hostel.name} fill className="object-cover" priority />
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
                    <div className="lg:col-span-7 space-y-12">
                        {/* Guest Favourite Banner - Now clickable */}
                        <ReviewDetailsDialog>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-8 border rounded-[2rem] bg-card shadow-sm gap-6 cursor-pointer hover:border-primary/20 transition-all">
                                <div className="flex gap-6 items-center">
                                    <div className="p-4 bg-primary/5 rounded-full border border-primary/10">
                                        <Trophy className="h-8 w-8 text-primary" strokeWidth={2.5} />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-black text-foreground tracking-tight">{t("guest_favourite")}</h3>
                                        <p className="text-xs text-muted-foreground font-medium max-w-xs">{t("guest_favourite_summary")}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-8 self-end sm:self-center pr-4">
                                    <div className="text-center">
                                        <p className="text-2xl font-black text-foreground">4.86</p>
                                        <div className="flex gap-0.5 justify-center mt-1">
                                            {[1,2,3,4,5].map(i => <Star key={i} className="h-2 w-2 fill-foreground" />)}
                                        </div>
                                    </div>
                                    <Separator orientation="vertical" className="h-10" />
                                    <div className="text-center">
                                        <p className="text-2xl font-black text-foreground">83</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1 underline cursor-pointer">{t("reviews")}</p>
                                    </div>
                                </div>
                            </div>
                        </ReviewDetailsDialog>

                        <div className="space-y-2">
                            <h2 className="text-3xl font-black text-foreground tracking-tight">Accommodation details</h2>
                            <p className="text-base text-muted-foreground font-medium uppercase tracking-wider text-xs">
                                {hostel.type} · {hostel.gender} Students · Nagpur
                            </p>
                        </div>

                        <Separator />

                        <div className="space-y-10">
                            <div className="flex gap-6">
                                <div className="p-3 bg-muted/20 rounded-2xl h-fit">
                                    <Zap className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-lg text-foreground tracking-tight">Academic Friendly</p>
                                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">Fast Wi-Fi and quiet hours for focused study.</p>
                                </div>
                            </div>
                            <div className="flex gap-6">
                                <div className="p-3 bg-muted/20 rounded-2xl h-fit">
                                    <ShieldCheck className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-lg text-foreground tracking-tight">Student Safety First</p>
                                    <p className="text-sm text-muted-foreground font-medium leading-relaxed">24/7 on-site security and verified roommate protocols.</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-6">
                            <h3 className="text-2xl font-black text-foreground tracking-tight">About this nest</h3>
                            <p className="text-base text-muted-foreground font-medium leading-relaxed italic border-l-4 border-primary/20 pl-6">
                                "{hostel.description || "A comfortable and secure space designed for students to thrive during their academic journey."}"
                            </p>
                        </div>

                        <Separator />

                        <div className="space-y-8">
                            <h3 className="text-2xl font-black text-foreground tracking-tight">What this place offers</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6">
                                {[
                                    { icon: Wifi, label: "Student Wi-Fi" },
                                    { icon: Shield, label: "CCTV Security" },
                                    { icon: Coffee, label: "Mess / Tiffins" },
                                    { icon: Building, label: "Common Lounge" }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4 font-bold text-muted-foreground">
                                        <item.icon className="h-5 w-5 text-primary" />
                                        <span className="text-sm uppercase tracking-widest">{item.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <ReservationCard hostel={hostel} />
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-24 pt-12 border-t space-y-12">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-3">
                            <Star className="h-6 w-6 fill-foreground" />
                            {MOCK_REVIEWS.length} {t("reviews")}
                        </h3>
                        <ReviewDetailsDialog>
                            <Button variant="ghost" className="font-black text-sm uppercase tracking-widest text-primary underline">Show All</Button>
                        </ReviewDetailsDialog>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-12">
                        {MOCK_REVIEWS.map((review) => (
                            <div key={review.id} className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12 border-2 border-primary/10 shadow-sm">
                                        <AvatarFallback className="bg-primary/5 text-primary font-black uppercase">{review.avatar}</AvatarFallback>
                                    </Avatar>
                                    <div className="space-y-0.5">
                                        <p className="font-black text-sm text-foreground">{review.name}</p>
                                        <p className="text-xs text-muted-foreground font-medium">{review.date}</p>
                                    </div>
                                </div>
                                <div className="flex gap-0.5 mb-2">
                                    {Array.from({ length: review.rating }).map((_, i) => (
                                        <Star key={i} className="h-2.5 w-2.5 fill-foreground" />
                                    ))}
                                </div>
                                <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                                    "{review.comment}"
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
