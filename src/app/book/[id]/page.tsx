
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { 
  ChevronLeft, 
  Star, 
  Shield, 
  Info, 
  CreditCard,
  Gem,
  Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { hostels as localHostels } from "@/lib/data"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { collection, addDoc, doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import type { Hostel } from "@/lib/types"

export default function RequestToBookPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [message, setMessage] = React.useState("");
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // Check local data first
    const localHostel = localHostels.find(h => String(h.id) === String(id));
    
    // If not found locally, check Firestore
    const docRef = useMemoFirebase(() => {
        if (!db || localHostel || !id) return null;
        return doc(db, "hostels", String(id));
    }, [db, id, localHostel]);

    const { data: dbHostel, isLoading } = useDoc<Hostel>(docRef);

    const hostel = localHostel || dbHostel;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing property details...</p>
            </div>
        );
    }

    if (!hostel) {
        return <div className="p-20 text-center font-bold">Property not found</div>;
    }

    const handleConfirmBooking = async () => {
        if (!user || !db) return;
        setIsSubmitting(true);

        const bookingData = { 
            studentId: String(user.uid), 
            studentName: String(user.displayName || user.email?.split('@')[0] || "Student User"), 
            ownerId: String(hostel.ownerUid || "demo-owner-id"),
            hostelId: String(hostel.id || id), 
            hostelName: String(hostel.name), 
            status: 'pending', 
            price: Number(hostel.price), 
            moveInDate: "2026-04-03", 
            duration: "1 Year", 
            message: message,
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
                toast({ title: "Request Sent!", description: "The owner has been notified." });
                router.push("/dashboard/student");
            })
            .catch(async () => {
                const error = new FirestorePermissionError({ path: 'bookings', operation: 'create', requestResourceData: bookingData });
                errorEmitter.emit('permission-error', error);
            })
            .finally(() => setIsSubmitting(false));
    }

    const coverImage = hostel.imageUrl || (hostel.photos && hostel.photos[0]) || placeholderImages.hostel.src;

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* Minimal Header */}
            <header className="h-20 border-b flex items-center px-6 lg:px-20 bg-background sticky top-0 z-50">
                <Link href={`/hostels/${id}`} className="flex items-center gap-2 text-foreground hover:bg-muted p-2 rounded-full transition-colors">
                    <ChevronLeft className="h-5 w-5" />
                </Link>
                <h1 className="text-3xl font-black font-headline text-foreground ml-4">Request to book</h1>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-12 max-w-[1120px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    {/* Left Column: Form Details */}
                    <div className="lg:col-span-7 space-y-12">
                        
                        {/* Message Section */}
                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-foreground">Message the host</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    Before you can continue, let Nest Easy know a little about your trip and why their place is a good fit.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 py-4">
                                <Avatar className="h-14 w-14">
                                    <AvatarImage src={placeholderImages.avatar.src} />
                                    <AvatarFallback>NE</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-black text-base">Hostel Manager</p>
                                    <p className="text-xs text-muted-foreground font-medium">Verified Property Owner</p>
                                </div>
                            </div>

                            <div className="relative">
                                <Textarea 
                                    className="min-h-[160px] rounded-2xl border-border p-4 text-base focus-visible:ring-primary/20"
                                    placeholder='Example: "Hi, I am looking for a quiet place to study for my upcoming VNIT semesters..."'
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                            </div>
                        </section>

                        <Separator />

                        {/* Payment Method Info */}
                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-foreground">Proceed to payment</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    You'll be directed to Razorpay to complete payment.
                                </p>
                            </div>
                            <div className="flex items-center gap-3 p-4 bg-muted/20 rounded-2xl border border-border/50">
                                <CreditCard className="h-5 w-5 text-primary" />
                                <span className="text-sm font-bold text-foreground">Razorpay Secure Checkout</span>
                            </div>
                        </section>

                        <Separator />

                        {/* Terms & Conditions */}
                        <section className="space-y-6">
                            <div className="space-y-4">
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    The host has 24 hours to accept your request. You'll pay now, but get a <span className="font-bold underline text-foreground">full refund</span> if the booking isn't confirmed.
                                </p>
                                <p className="text-[10px] text-muted-foreground font-medium">
                                    By selecting the button below, I agree to the <span className="underline font-bold text-foreground">booking terms</span>.
                                </p>
                            </div>

                            <Button 
                                className="w-full sm:w-auto px-12 h-14 text-lg font-black bg-foreground hover:bg-foreground/90 text-background rounded-xl shadow-xl transition-all active:scale-[0.98]"
                                onClick={handleConfirmBooking}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Continue to Razorpay"}
                            </Button>
                        </section>
                    </div>

                    {/* Right Column: Price Summary Sidebar */}
                    <div className="lg:col-span-5">
                        <Card className="sticky top-32 shadow-2xl border-border rounded-3xl overflow-hidden bg-card border-t-0">
                            <CardContent className="p-0">
                                <div className="p-6 flex gap-4">
                                    <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                                        <Image src={coverImage} alt="Hostel" fill className="object-cover" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-black text-sm tracking-tight">{hostel.name}</h3>
                                        <div className="flex items-center gap-1 text-[10px] font-bold">
                                            <Star className="h-3 w-3 fill-foreground" />
                                            <span>{hostel.rating || 5.0} (Verified)</span>
                                            <span className="text-muted-foreground">· Guest favourite</span>
                                        </div>
                                    </div>
                                </div>

                                <Separator className="opacity-50" />

                                <div className="p-6 space-y-6">
                                    <div className="space-y-4">
                                        <h4 className="text-xl font-black tracking-tight">Price details</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span>1 month x ₹{hostel.price.toLocaleString()}</span>
                                                <span>₹{hostel.price.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span className="underline cursor-pointer">Security deposit</span>
                                                <span>₹0</span>
                                            </div>
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span className="underline cursor-pointer">Service fee</span>
                                                <span>₹0</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between font-black text-lg tracking-tight">
                                        <span>Total (INR)</span>
                                        <span>₹{hostel.price.toLocaleString()}</span>
                                    </div>

                                    <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5 flex items-center gap-3">
                                        <Gem className="h-5 w-5 text-primary" />
                                        <p className="text-[10px] font-black uppercase text-primary tracking-widest leading-none">Rare find! This place is usually booked</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
