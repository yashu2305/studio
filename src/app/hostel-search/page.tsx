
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
  Building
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
      {Array.from({ length: 5 }, (_, i) => (
        <Star 
          key={i} 
          className={`w-3 h-3 ${i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-muted/30"}`} 
        />
      ))}
      <span className="text-[10px] font-bold text-muted-foreground ml-1">{rating.toFixed(1)}</span>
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

function BookingForm({ hostel, onComplete }: { hostel: Hostel, onComplete: () => void }) {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [step, setStep] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [formData, setFormData] = React.useState({ 
        moveInDate: "", 
        duration: "1 Year", 
        preferences: { 
            cleanliness: "Very important", 
            noiseLevel: "Moderate", 
            studyHabits: "Regular", 
            interests: "General", 
            sleepSchedule: "Early bird" 
        } 
    });

    const handleBookingSubmit = () => {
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
                cleanliness: String(formData.preferences.cleanliness),
                noiseLevel: String(formData.preferences.noiseLevel),
                studyHabits: String(formData.preferences.studyHabits),
                interests: String(formData.preferences.interests),
                sleepSchedule: String(formData.preferences.sleepSchedule),
            }, 
            createdAt: new Date().toISOString() 
        };

        addDoc(collection(db, "bookings"), bookingData)
            .then(() => {
                setDoc(doc(db, "users", user.uid), { preferences: formData.preferences }, { merge: true });
                toast({ title: "Request Sent!", description: "Live tracking active on dashboard." });
                onComplete();
            })
            .catch(async () => {
                const error = new FirestorePermissionError({ path: 'bookings', operation: 'create', requestResourceData: bookingData });
                errorEmitter.emit('permission-error', error);
            })
            .finally(() => setIsSubmitting(false));
    };

    return (
        <div className="space-y-6 pt-4">
            {step === 1 ? (
                <div className="space-y-4">
                    <div className="grid gap-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Move-in Date</Label>
                            <Input type="date" value={formData.moveInDate} onChange={e => setFormData({...formData, moveInDate: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Stay Length</Label>
                            <Select value={formData.duration} onValueChange={v => setFormData({...formData, duration: v})}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="6 Months">6 Months</SelectItem>
                                    <SelectItem value="1 Year">1 Year</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <Button className="w-full h-11 font-bold shadow-lg" onClick={() => setStep(2)} disabled={!formData.moveInDate}>
                        Confirm Dates <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-start gap-3 mb-4">
                        <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-[11px] text-muted-foreground leading-relaxed">Preferences help the owner match you with compatible roommates.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Cleanliness Importance</Label>
                            <Select value={formData.preferences.cleanliness} onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, cleanliness: v}})}>
                                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Very important">Very important</SelectItem>
                                    <SelectItem value="Somewhat important">Somewhat important</SelectItem>
                                    <SelectItem value="Not important">Not important</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button variant="outline" className="flex-1 h-11" onClick={() => setStep(1)}>Back</Button>
                        <Button className="flex-1 h-11 shadow-lg" onClick={handleBookingSubmit} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Confirm & Send"}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function HostelDetailsDialog({ hostel }: { hostel: Hostel }) {
    const [isBooking, setIsBooking] = React.useState(false);
    const [open, setOpen] = React.useState(false);

    return (
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if(!v) setIsBooking(false); }}>
            <DialogTrigger asChild>
                <Button size="sm" className="flex-1 h-9 shadow-sm">View Details</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-2xl">
                <DialogHeader className="p-6 border-b bg-muted/10">
                    <DialogTitle className="font-headline text-2xl font-black text-primary tracking-tight">{hostel.name}</DialogTitle>
                    <DialogDescription className="flex items-center gap-1 text-xs">
                        <MapPin className="h-3.5 w-3.5" /> {hostel.area}, {hostel.city}
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    {isBooking ? (
                        <div className="max-w-md mx-auto">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-primary/10 rounded-full text-primary"><ShieldCheck className="h-6 w-6"/></div>
                                <h3 className="font-headline font-black text-xl">Residency Application</h3>
                            </div>
                            <BookingForm hostel={hostel} onComplete={() => setOpen(false)} />
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="relative h-60 w-full bg-muted rounded-2xl overflow-hidden shadow-inner">
                                <Image 
                                    src={placeholderImages.hostelRoom.src} 
                                    alt={hostel.name} 
                                    fill 
                                    className="object-cover" 
                                    data-ai-hint={placeholderImages.hostelRoom.hint}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="md:col-span-2 space-y-6">
                                    <div className="space-y-2">
                                        <h3 className="font-black text-lg font-headline flex items-center gap-2"><Building className="h-4 w-4 text-primary" /> About Property</h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {hostel.description || "A safe and vibrant community designed for student growth. Includes 24/7 power, high-speed fiber internet, and biometric entry."}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {(hostel.amenities || ['Fast Wi-Fi', 'Security', 'Laundry', 'Meals']).map(a => (
                                            <Badge key={a} variant="secondary" className="text-[10px] px-2.5 py-1 font-bold">{a}</Badge>
                                        ))}
                                    </div>
                                </div>
                                <Card className="h-fit border-primary/10 bg-primary/[0.02] shadow-sm">
                                    <CardHeader className="p-5">
                                        <CardDescription className="text-[10px] uppercase font-black tracking-widest mb-1">Starting Price</CardDescription>
                                        <CardTitle className="text-3xl font-black text-primary">₹{hostel.price.toLocaleString()}<span className="text-sm text-muted-foreground font-medium">/mo</span></CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-5 pt-0">
                                        <Button className="w-full h-11 font-bold shadow-lg group" onClick={() => setIsBooking(true)}>
                                            Request Spot <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

function LocalHostelCard({ hostel, index }: { hostel: Hostel, index: number }) {
  return (
    <Card className="flex flex-col overflow-hidden border-border/50 transition-all duration-300 hover:shadow-xl group hover:-translate-y-1 bg-card">
      <div className="relative h-48 overflow-hidden">
        <Image 
            src={placeholderImages.hostel.src} 
            alt={hostel.name} 
            fill 
            className="object-cover group-hover:scale-105 transition-transform duration-700" 
            data-ai-hint={placeholderImages.hostel.hint}
        />
        <div className="absolute top-3 left-3 flex flex-col gap-2">
            <Badge variant="secondary" className="bg-white/90 backdrop-blur text-foreground text-[10px] font-black border-none px-2 shadow-sm">
                {hostel.gender} Only
            </Badge>
            <Badge variant="outline" className="border-green-500/30 text-green-600 bg-green-50/90 backdrop-blur text-[9px] font-black uppercase px-2 shadow-sm">Verified</Badge>
        </div>
      </div>
      <CardContent className="p-5 flex-grow">
        <CardTitle className="text-lg font-headline font-bold truncate mb-1 text-primary">{hostel.name}</CardTitle>
        <CardDescription className="text-[11px] flex items-center gap-1 font-medium"><MapPin className="h-3 w-3 text-primary" /> {hostel.area}, Nagpur</CardDescription>
        <div className="mt-5 flex justify-between items-end">
          <StarRating rating={hostel.rating} />
          <p className="text-xl font-black font-headline text-primary tracking-tighter">₹{hostel.price.toLocaleString()}</p>
        </div>
      </CardContent>
      <CardFooter className="p-5 pt-0 flex gap-3">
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
    <div className="flex flex-col h-[calc(100vh-60px)] bg-muted/[0.03]">
        <header className="p-8 md:p-12 border-b bg-card shadow-sm">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8">
                <div className="space-y-1">
                    <h1 className="text-3xl md:text-4xl font-headline font-black text-primary tracking-tight">Discover Your Nest</h1>
                    <p className="text-muted-foreground text-sm font-medium">Find premium hostels and PGs across Nagpur.</p>
                </div>
                <div className="relative w-full max-w-md">
                    <Input 
                        placeholder="Search areas or property names..." 
                        className="pl-12 h-12 rounded-2xl border-primary/10 shadow-sm focus:ring-primary/20 bg-background" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8 md:p-12">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-3">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Showing {filtered.length} Properties
                    </h2>
                </div>
                {filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filtered.map((hostel, index) => <LocalHostelCard key={hostel.id} hostel={hostel} index={index} />)}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 bg-card rounded-3xl border-2 border-dashed border-primary/10 shadow-sm">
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
