"use client"

import * as React from "react"
import Image from "next/image"
import { Search, Star, Heart, MessageCircle, Shield, MapPin, BedDouble, Users, Loader2, AlertTriangle, Info, CheckCircle2, ChevronRight, Sparkles, Clock } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GoogleMap, LoadScript } from "@react-google-maps/api"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel, Booking, RoommatePreferences } from "@/lib/types"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp, doc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

const mapContainerStyle = { width: '100%', height: '100%', borderRadius: '0.5rem' };

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`w-4 h-4 ${i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
      ))}
      <span className="ml-2 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
    </div>
  )
}

function ContactOwnerDialog({ hostel }: { hostel: Hostel }) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [message, setMessage] = React.useState(`I'm interested in ${hostel.name}!`);
  const [isSending, setIsSending] = React.useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    setIsSending(true);
    const data = { senderUid: user.uid, senderName: user.displayName || user.email, ownerUid: hostel.ownerUid, hostelId: hostel.id, hostelName: hostel.name, message, createdAt: serverTimestamp() };
    addDoc(collection(db, "inquiries"), data)
        .then(() => { toast({ title: "Sent!" }); setIsSending(false); })
        .catch(() => setIsSending(false));
  };

  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline" size="sm"><MessageCircle className="mr-2 h-4 w-4" /> Contact</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Contact Owner</DialogTitle></DialogHeader>
        <form onSubmit={handleSendMessage} className="space-y-4 py-4">
            <Textarea value={message} onChange={e => setMessage(e.target.value)} required />
            <Button type="submit" disabled={isSending} className="w-full">{isSending && <Loader2 className="mr-2 animate-spin" />} Send Message</Button>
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
    const [formData, setFormData] = React.useState({ moveInDate: "", duration: "1 Year", preferences: { cleanliness: "Somewhat important", noiseLevel: "Moderate", studyHabits: "Regular study schedule", interests: "General", sleepSchedule: "Flexible" } as RoommatePreferences });

    const handleBookingSubmit = () => {
        if (!user || !db) return;
        setIsSubmitting(true);
        const data: Partial<Booking> = { studentUid: user.uid, studentName: user.displayName || user.email!, ownerUid: hostel.ownerUid, hostelId: hostel.id, hostelName: hostel.name, status: 'pending', price: hostel.price, moveInDate: formData.moveInDate, duration: formData.duration, preferences: formData.preferences, createdAt: serverTimestamp() };
        addDoc(collection(db, "bookings"), data).then(() => {
            setDoc(doc(db, "users", user.uid), { preferences: formData.preferences, role: "student" }, { merge: true });
            toast({ title: "Booking Sent!" });
            onSuccess();
        }).finally(() => setIsSubmitting(false));
    };

    return (
        <div className="space-y-6">
            {step === 1 ? (
                <div className="space-y-4">
                    <Label>Move-in Date</Label>
                    <Input type="date" value={formData.moveInDate} onChange={e => setFormData({...formData, moveInDate: e.target.value})} />
                    <Button className="w-full" onClick={() => setStep(2)} disabled={!formData.moveInDate}>Next</Button>
                </div>
            ) : (
                <div className="space-y-4">
                    <Label>Cleanliness Preference</Label>
                    <Select value={formData.preferences.cleanliness} onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, cleanliness: v}})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="Very important">Very important</SelectItem><SelectItem value="Somewhat important">Somewhat important</SelectItem></SelectContent>
                    </Select>
                    <div className="flex gap-2">
                        <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                        <Button className="flex-1" onClick={handleBookingSubmit} disabled={isSubmitting}>{isSubmitting ? <Loader2 className="animate-spin" /> : "Confirm"}</Button>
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
            <DialogTrigger asChild><Button size="sm">Details</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 border-b"><DialogTitle>{hostel.name}</DialogTitle><DialogDescription>Located in {hostel.area}</DialogDescription></DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    {isBooking ? <BookingForm hostel={hostel} onSuccess={() => setOpen(false)} /> : (
                        <div className="space-y-6">
                            <div className="relative h-48 w-full bg-muted rounded-lg"><Image src={hostel.imageUrl} alt={hostel.name} fill className="object-cover rounded-lg" /></div>
                            <div className="flex justify-between items-start">
                                <div><StarRating rating={hostel.rating} /><p className="text-sm text-muted-foreground mt-1">{hostel.address}</p></div>
                                <div className="text-right"><p className="text-2xl font-bold">₹{hostel.price}</p><p className="text-[10px] uppercase font-bold text-muted-foreground">Per Month</p></div>
                            </div>
                            <Separator />
                            <div><h3 className="font-semibold mb-2">Description</h3><p className="text-sm text-muted-foreground">{hostel.description}</p></div>
                            <Button className="w-full" onClick={() => setIsBooking(true)}>Initiate Booking</Button>
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

function LocalHostelCard({ hostel }: { hostel: Hostel }) {
  return (
    <Card className="flex flex-col overflow-hidden border-border transition-shadow hover:shadow-lg">
      <CardHeader className="p-0 relative h-40">
        <Image src={hostel.imageUrl} alt={hostel.name} fill className="object-cover" />
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline">{hostel.name}</CardTitle>
        <CardDescription className="text-xs flex items-center gap-1"><MapPin className="h-3 w-3" /> {hostel.area}</CardDescription>
        <div className="mt-3 flex justify-between items-center">
          <StarRating rating={hostel.rating} />
          <Badge variant="outline" className="text-[10px]">Safety: {hostel.safetyScore}</Badge>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-2">
        <ContactOwnerDialog hostel={hostel} />
        <HostelDetailsDialog hostel={hostel} />
      </CardFooter>
    </Card>
  )
}

export default function HostelSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const filtered = localHostels.filter(h => h.name.toLowerCase().includes(searchTerm.toLowerCase()) || h.area.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="flex flex-col h-[calc(100vh-60px)]">
        <header className="p-6 border-b bg-card">
            <h1 className="text-3xl font-headline font-bold text-primary">Hostel Search</h1>
            <div className="mt-4 relative max-w-md">
                <Input placeholder="City or Hostel..." className="pl-10" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map(hostel => <LocalHostelCard key={hostel.id} hostel={hostel} />)}
            </div>
        </main>
    </div>
  )
}