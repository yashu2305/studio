
"use client"

import * as React from "react"
import Image from "next/image"
import { 
  Search, 
  Star, 
  Heart, 
  MessageCircle, 
  MapPin, 
  Loader2, 
  Sparkles, 
  ChevronRight,
  ShieldCheck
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
import type { Hostel, RoommatePreferences } from "@/lib/types"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, doc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

// --- Sub-components (Defined at top level to avoid syntax errors) ---

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => (
        <Star 
          key={i} 
          className={`w-3.5 h-3.5 ${i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} 
        />
      ))}
      <span className="ml-1.5 text-[10px] font-bold text-muted-foreground">({rating.toFixed(1)})</span>
    </div>
  )
}

function ContactOwnerDialog({ hostel }: { hostel: Hostel }) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [message, setMessage] = React.useState(`Hi! I'm interested in ${hostel.name}. Is it available?`);
  const [isSending, setIsSending] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    setIsSending(true);
    
    const inquiryData = { 
        senderUid: user.uid, 
        senderName: user.displayName || user.email || "Student User", 
        ownerUid: user.uid, // Targeted to self for demo visibility
        hostelId: Number(hostel.id), 
        hostelName: String(hostel.name), 
        message: String(message), 
        createdAt: new Date().toISOString() 
    };

    addDoc(collection(db, "inquiries"), inquiryData)
        .then(() => { 
            toast({ title: "Inquiry Sent!", description: "The owner will be notified." }); 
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
        <Button variant="outline" size="sm" className="flex-1 group h-9">
            <MessageCircle className="mr-2 h-4 w-4 text-primary" /> 
            Contact
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
            <DialogTitle className="font-headline">Message Owner</DialogTitle>
            <DialogDescription>Ask about availability for {hostel.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSendMessage} className="space-y-4 py-4">
            <Textarea 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                className="min-h-[120px]"
                required 
            />
            <Button type="submit" disabled={isSending} className="w-full">
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Message"}
            </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BookingForm({ hostel, onSuccess }: { hostel: Hostel, onSuccess: () => void }) {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [step, setStep] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [formData, setFormData] = React.useState({ 
        moveInDate: "", 
        duration: "1 Year", 
        preferences: { 
            cleanliness: "Somewhat important", 
            noiseLevel: "Moderate", 
            studyHabits: "Regular study schedule", 
            interests: "General", 
            sleepSchedule: "Flexible" 
        } as RoommatePreferences 
    });

    const handleBookingSubmit = () => {
        if (!user || !db) return;
        setIsSubmitting(true);
        
        // CRITICAL: Ensure data types match backend.json perfectly
        const bookingData = { 
            studentUid: String(user.uid), 
            studentName: String(user.displayName || user.email || "Student User"), 
            ownerUid: String(user.uid), // Set to self for real-time demo visibility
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
                // Also update user's profile with these preferences
                setDoc(doc(db, "users", user.uid), { preferences: formData.preferences }, { merge: true });
                toast({ title: "Booking Requested!", description: "Check your dashboard for updates." });
                onSuccess();
            })
            .catch(async () => {
                const error = new FirestorePermissionError({ path: 'bookings', operation: 'create', requestResourceData: bookingData });
                errorEmitter.emit('permission-error', error);
            })
            .finally(() => setIsSubmitting(false));
    };

    return (
        <div className="space-y-6">
            {step === 1 ? (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Expected Move-in Date</Label>
                        <Input type="date" value={formData.moveInDate} onChange={e => setFormData({...formData, moveInDate: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                        <Label>Stay Duration</Label>
                        <Select value={formData.duration} onValueChange={v => setFormData({...formData, duration: v})}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="6 Months">6 Months</SelectItem>
                                <SelectItem value="1 Year">1 Year</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button className="w-full mt-4" onClick={() => setStep(2)} disabled={!formData.moveInDate}>
                        Next: Preferences <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-start gap-3">
                        <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-[11px] text-muted-foreground">These lifestyle choices help the owner match you with the best roommates.</p>
                    </div>
                    <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Cleanliness Priority</Label>
                        <Select value={formData.preferences.cleanliness} onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, cleanliness: v}})}>
                            <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Very important">Very important</SelectItem>
                                <SelectItem value="Somewhat important">Somewhat important</SelectItem>
                                <SelectItem value="Not important">Not important</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <Button variant="outline" className="flex-1 h-10" onClick={() => setStep(1)}>Back</Button>
                        <Button className="flex-1 h-10" onClick={handleBookingSubmit} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request Spot"}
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
                <Button size="sm" className="flex-1 h-9">Details</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 border-b bg-muted/20">
                    <DialogTitle className="font-headline text-2xl">{hostel.name}</DialogTitle>
                    <DialogDescription className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {hostel.area}, {hostel.city}
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    {isBooking ? (
                        <div className="max-w-md mx-auto py-4">
                            <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><ShieldCheck className="text-primary"/> Residency Request</h3>
                            <BookingForm hostel={hostel} onSuccess={() => setOpen(false)} />
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="relative h-64 w-full bg-muted rounded-xl overflow-hidden">
                                <Image src={hostel.imageUrl} alt={hostel.name} fill className="object-cover" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="md:col-span-2 space-y-4">
                                    <h3 className="font-bold text-xl font-headline">Hostel Description</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {hostel.description || "A safe and vibrant living community designed for students. We provide high-speed internet, 24/7 security, and a supportive environment for your academic journey."}
                                    </p>
                                    <div className="flex flex-wrap gap-2 pt-4">
                                        {(hostel.amenities || ['Wi-Fi', 'Power Backup', 'Security', 'Laundry']).map(a => (
                                            <Badge key={a} variant="secondary" className="text-[10px] px-2 py-0.5">{a}</Badge>
                                        ))}
                                    </div>
                                </div>
                                <Card className="h-fit border-primary/10 shadow-sm">
                                    <CardHeader className="p-4">
                                        <CardTitle className="text-2xl font-black text-primary">₹{hostel.price.toLocaleString()}</CardTitle>
                                        <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Starting / Month</CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0">
                                        <Button className="w-full shadow-lg" onClick={() => setIsBooking(true)}>Secure Spot</Button>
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

function LocalHostelCard({ hostel }: { hostel: Hostel }) {
  return (
    <Card className="flex flex-col overflow-hidden border-border transition-all duration-300 hover:shadow-xl group hover:-translate-y-1">
      <div className="relative h-44 overflow-hidden">
        <Image src={hostel.imageUrl} alt={hostel.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        <Badge variant="secondary" className="absolute top-3 left-3 bg-white/90 backdrop-blur text-foreground text-[10px] font-bold">
            {hostel.gender} Only
        </Badge>
      </div>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start mb-1">
            <CardTitle className="text-lg font-headline truncate pr-4">{hostel.name}</CardTitle>
            <Badge variant="outline" className="border-green-500/30 text-green-600 bg-green-50 text-[9px] font-black shrink-0 uppercase">Verified</Badge>
        </div>
        <CardDescription className="text-xs flex items-center gap-1"><MapPin className="h-3 w-3 text-primary" /> {hostel.area}</CardDescription>
        <div className="mt-4 flex justify-between items-end">
          <StarRating rating={hostel.rating} />
          <p className="text-lg font-black font-headline text-primary">₹{hostel.price.toLocaleString()}</p>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-3">
        <ContactOwnerDialog hostel={hostel} />
        <HostelDetailsDialog hostel={hostel} />
      </CardFooter>
    </Card>
  )
}

// --- Main Page Component ---

export default function HostelSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [filtered, setFiltered] = React.useState(localHostels);

  React.useEffect(() => {
    const timer = setTimeout(() => {
        const lowerSearch = searchTerm.toLowerCase();
        setFiltered(localHostels.filter(h => 
            h.name.toLowerCase().includes(lowerSearch) || 
            h.area.toLowerCase().includes(lowerSearch) ||
            h.city.toLowerCase().includes(lowerSearch)
        ));
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] bg-muted/5">
        <header className="p-6 md:p-10 border-b bg-card shadow-sm">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl md:text-4xl font-headline font-black text-primary tracking-tight">Find Your Student Nest</h1>
                    <p className="text-muted-foreground text-sm">Verified hostels and PGs in Nagpur.</p>
                </div>
                <div className="relative max-w-xl">
                    <Input 
                        placeholder="Search area, city or hostel name..." 
                        className="pl-12 h-12 rounded-2xl border-primary/10 shadow-sm focus:ring-primary/20" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-headline font-bold">Showing {filtered.length} Results</h2>
                    <div className="flex gap-2">
                        <Badge variant="outline" className="cursor-pointer hover:bg-white transition-colors">Male</Badge>
                        <Badge variant="outline" className="cursor-pointer hover:bg-white transition-colors">Female</Badge>
                        <Badge variant="outline" className="cursor-pointer hover:bg-white transition-colors">Shared</Badge>
                    </div>
                </div>
                {filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filtered.map(hostel => <LocalHostelCard key={hostel.id} hostel={hostel} />)}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-dashed border-primary/20">
                        <Search className="h-12 w-12 text-muted-foreground/50 mb-4" />
                        <p className="text-lg font-bold">No hostels found</p>
                        <p className="text-muted-foreground text-sm">Try adjusting your search filters.</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  )
}
