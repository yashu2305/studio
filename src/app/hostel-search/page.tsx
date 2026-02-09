"use client"

import * as React from "react"
import Image from "next/image"
import { 
  Search, 
  Star, 
  Heart, 
  MessageCircle, 
  Shield, 
  MapPin, 
  BedDouble, 
  Users, 
  Loader2, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight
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
import type { Hostel, Booking, RoommatePreferences } from "@/lib/types"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp, doc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => (
        <Star 
          key={i} 
          className={`w-4 h-4 ${i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} 
        />
      ))}
      <span className="ml-2 text-[10px] font-bold text-muted-foreground">({rating.toFixed(1)})</span>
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
    if (!user || !db) {
        toast({ variant: "destructive", title: "Authentication required", description: "Please login to contact owners." });
        return;
    }
    setIsSending(true);
    
    // For prototype purposes, assign the inquiry to the current user as owner so they can see it
    const inquiryData = { 
        senderUid: user.uid, 
        senderName: user.displayName || user.email || "Anonymous Student", 
        ownerUid: user.uid, 
        hostelId: hostel.id, 
        hostelName: hostel.name, 
        message, 
        createdAt: serverTimestamp() 
    };

    addDoc(collection(db, "inquiries"), inquiryData)
        .then(() => { 
            toast({ title: "Message Sent!", description: "Check your Owner Dashboard to see the inquiry." }); 
            setIsSending(false);
            setOpen(false);
        })
        .catch(async () => {
            const permissionError = new FirestorePermissionError({
                path: 'inquiries',
                operation: 'create',
                requestResourceData: inquiryData
            });
            errorEmitter.emit('permission-error', permissionError);
            setIsSending(false);
        });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1 group">
            <MessageCircle className="mr-2 h-4 w-4 text-primary group-hover:scale-110 transition-transform" /> 
            Contact
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
            <DialogTitle className="font-headline">Message Owner</DialogTitle>
            <DialogDescription>Your inquiry will be sent to the owner of {hostel.name} instantly.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSendMessage} className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="message">Your Message</Label>
                <Textarea 
                    id="message"
                    value={message} 
                    onChange={e => setMessage(e.target.value)} 
                    placeholder="Type your question here..."
                    className="min-h-[120px]"
                    required 
                />
            </div>
            <Button type="submit" disabled={isSending} className="w-full">
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ChevronRight className="mr-2 h-4 w-4" />} 
                Send Inquiry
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
        
        const bookingData: Partial<Booking> = { 
            studentUid: user.uid, 
            studentName: user.displayName || user.email!, 
            // PROTOTYPE LOGIC: Assign current user as owner so you can see the request on your dashboard
            ownerUid: user.uid, 
            hostelId: hostel.id, 
            hostelName: hostel.name, 
            status: 'pending', 
            price: hostel.price, 
            moveInDate: formData.moveInDate, 
            duration: formData.duration, 
            preferences: formData.preferences, 
            createdAt: serverTimestamp() 
        };

        addDoc(collection(db, "bookings"), bookingData)
            .then(() => {
                setDoc(doc(db, "users", user.uid), { 
                    preferences: formData.preferences, 
                    role: "student",
                    name: user.displayName || "Student User",
                    email: user.email
                }, { merge: true });
                
                toast({ title: "Booking Requested!", description: "View it now in your 'Owner Dashboard > Booking Requests'." });
                onSuccess();
            })
            .catch(async () => {
                const permissionError = new FirestorePermissionError({
                    path: 'bookings',
                    operation: 'create',
                    requestResourceData: bookingData
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => setIsSubmitting(false));
    };

    return (
        <div className="space-y-6">
            {step === 1 ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="space-y-2">
                        <Label>Move-in Date</Label>
                        <Input type="date" value={formData.moveInDate} onChange={e => setFormData({...formData, moveInDate: e.target.value})} className="w-full" />
                    </div>
                    <div className="space-y-2">
                        <Label>Stay Duration</Label>
                        <Select value={formData.duration} onValueChange={v => setFormData({...formData, duration: v})}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="6 Months">6 Months</SelectItem>
                                <SelectItem value="1 Year">1 Year</SelectItem>
                                <SelectItem value="Summer Program">Summer Program</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button className="w-full mt-4" onClick={() => setStep(2)} disabled={!formData.moveInDate}>
                        Next: Roommate Preferences <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-start gap-3">
                        <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-[11px] text-muted-foreground">These lifestyle choices help our AI find you the perfect roommate once you move in.</p>
                    </div>
                    <div className="space-y-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Cleanliness Preference</Label>
                            <Select value={formData.preferences.cleanliness} onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, cleanliness: v}})}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Very important">Very important</SelectItem>
                                    <SelectItem value="Somewhat important">Somewhat important</SelectItem>
                                    <SelectItem value="Not important">Not important</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">Preferred Noise Level</Label>
                            <Select value={formData.preferences.noiseLevel} onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, noiseLevel: v}})}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Quiet">Quiet (Studious)</SelectItem>
                                    <SelectItem value="Moderate">Moderate</SelectItem>
                                    <SelectItem value="Social">Social / Active</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                        <Button className="flex-1" onClick={handleBookingSubmit} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />} 
                            Request Spot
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
                <Button size="sm" className="flex-1">View Details</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 border-b bg-muted/20">
                    <DialogTitle className="font-headline text-2xl">{hostel.name}</DialogTitle>
                    <DialogDescription className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {hostel.area}, {hostel.city}</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    {isBooking ? (
                        <div className="max-w-md mx-auto">
                            <div className="flex items-center gap-2 mb-6">
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setIsBooking(false)}><ChevronRight className="h-4 w-4 rotate-180"/></Button>
                                <h3 className="font-bold text-lg">Relocation Setup</h3>
                            </div>
                            <BookingForm hostel={hostel} onSuccess={() => setOpen(false)} />
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="relative h-64 w-full bg-muted rounded-xl overflow-hidden shadow-inner">
                                <Image src={hostel.imageUrl} alt={hostel.name} fill className="object-cover" />
                                <Badge className="absolute top-4 right-4 bg-background/80 backdrop-blur text-foreground border-primary/20">Safety Score: {hostel.safetyScore}/10</Badge>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="md:col-span-2 space-y-6">
                                    <div className="space-y-2">
                                        <h3 className="font-bold text-xl font-headline">About this property</h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{hostel.description}</p>
                                    </div>
                                    
                                    <div className="space-y-3">
                                        <h4 className="font-semibold text-sm">Key Amenities</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {hostel.amenities?.map(a => (
                                                <Badge key={a} variant="secondary" className="font-normal text-[10px]">{a}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                
                                <Card className="h-fit bg-primary/[0.02] border-primary/10">
                                    <CardHeader className="p-4 pb-2">
                                        <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Monthly Rent</p>
                                        <CardTitle className="text-2xl font-black font-headline text-primary">₹{hostel.price.toLocaleString()}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0">
                                        <div className="flex flex-col gap-3 mt-4">
                                            <Button className="w-full shadow-lg shadow-primary/20" onClick={() => setIsBooking(true)}>Book Now</Button>
                                            <p className="text-[10px] text-center text-muted-foreground italic">Instant confirmation pending owner approval.</p>
                                        </div>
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
    <Card className="flex flex-col overflow-hidden border-border transition-all duration-300 hover:shadow-xl hover:border-primary/20 group">
      <CardHeader className="p-0 relative h-44">
        <Image src={hostel.imageUrl} alt={hostel.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <Badge variant="secondary" className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-foreground text-[10px] font-bold">
            <Users className="h-3 w-3 mr-1" /> For {hostel.gender}
        </Badge>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start mb-1">
            <CardTitle className="text-lg font-headline truncate pr-2">{hostel.name}</CardTitle>
            <Badge variant="outline" className="border-green-500/30 text-green-600 bg-green-50 text-[9px] font-black tracking-tighter shrink-0 flex items-center gap-1">
                <Shield className="h-2.5 w-2.5" /> SAFE
            </Badge>
        </div>
        <CardDescription className="text-xs flex items-center gap-1 text-muted-foreground"><MapPin className="h-3 w-3" /> {hostel.area}</CardDescription>
        <div className="mt-4 flex justify-between items-end">
          <div className="space-y-1">
            <StarRating rating={hostel.rating} />
            <p className="text-[10px] text-muted-foreground font-medium">{hostel.type}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-black font-headline text-primary">₹{hostel.price.toLocaleString()}</p>
            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">per month</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-3">
        <ContactOwnerDialog hostel={hostel} />
        <HostelDetailsDialog hostel={hostel} />
      </CardFooter>
    </Card>
  )
}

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
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary tracking-tight">Find Your Student Nest</h1>
                    <p className="text-muted-foreground mt-2 text-sm md:text-base">Secure, affordable accommodation in Nagpur's top student areas.</p>
                </div>
                <div className="relative max-w-xl">
                    <Input 
                        placeholder="Search by area, hostel name, or city..." 
                        className="pl-12 h-12 text-base rounded-2xl border-primary/10 focus-visible:ring-primary/20 shadow-inner" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-headline font-bold">Available Listings <span className="text-muted-foreground font-normal ml-2">({filtered.length})</span></h2>
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="hidden sm:flex">Top Rated</Badge>
                        <Badge variant="outline" className="hidden sm:flex">Verified Only</Badge>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filtered.map(hostel => <LocalHostelCard key={hostel.id} hostel={hostel} />)}
                </div>
                
                {filtered.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-3xl bg-card">
                        <div className="p-4 bg-muted rounded-full mb-4">
                            <Search className="h-10 w-10 text-muted-foreground/50" />
                        </div>
                        <h3 className="text-xl font-bold font-headline">No nests found</h3>
                        <p className="text-muted-foreground max-w-xs mt-2">Try adjusting your search terms or exploring different areas of Nagpur.</p>
                        <Button variant="outline" className="mt-6" onClick={() => setSearchTerm("")}>Clear Search</Button>
                    </div>
                )}
            </div>
        </main>
    </div>
  )
}
