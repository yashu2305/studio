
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
  Send,
  Gem,
  Loader2,
  Clock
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
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-white">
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
            type: 'hostel',
            status: 'pending', 
            price: Number(hostel.price), 
            moveInDate: "2026-04-03", 
            duration: "1 Year", 
            message: message,
            createdAt: new Date().toISOString() 
        };

        addDoc(collection(db, "bookings"), bookingData)
            .then(() => {
                toast({ title: "Request Sent!", description: "The owner has been notified. You can pay once they approve." });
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
        <div className="min-h-screen bg-white pb-20">
            {/* Minimal Header */}
            <header className="h-20 border-b flex items-center px-6 lg:px-20 bg-white sticky top-0 z-50">
                <Link href={`/hostels/${id}`} className="flex items-center gap-2 text-foreground hover:bg-muted p-2 rounded-full transition-colors">
                    <ChevronLeft className="h-5 w-5" />
                </Link>
                <h1 className="text-2xl font-black font-headline text-foreground ml-4 tracking-tight">Confirm Request</h1>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-12 max-w-[1120px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    {/* Left Column: Form Details */}
                    <div className="lg:col-span-7 space-y-12">
                        
                        {/* Request Summary */}
                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-foreground">Your relocation request</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    Send a request to the host to check availability and roommate compatibility.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 py-6 border-y border-border/50">
                                <div className="p-3 bg-primary/5 rounded-2xl">
                                    <Clock className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-base">Step 1: Send Request</p>
                                    <p className="text-xs text-muted-foreground font-medium">Host reviews your profile & preferences</p>
                                </div>
                            </div>
                        </section>

                        {/* Message Section */}
                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-xl font-black text-foreground">Message the host</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    Share why you're looking for a room and any specific needs.
                                </p>
                            </div>

                            <div className="relative">
                                <Textarea 
                                    className="min-h-[160px] rounded-2xl border-border p-4 text-base focus-visible:ring-primary/20 bg-muted/5 shadow-none"
                                    placeholder='Example: "Hi, I am looking for a quiet place to study for my upcoming semesters at VNIT..."'
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                            </div>
                        </section>

                        <Separator />

                        {/* Process Info */}
                        <section className="space-y-6">
                            <div className="p-6 bg-muted/20 rounded-3xl space-y-4">
                                <div className="flex items-center gap-3">
                                    <Info className="h-5 w-5 text-primary" />
                                    <h3 className="font-black text-sm">What happens next?</h3>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                                    The host will review your request. Once they accept, you'll be notified via the dashboard to complete the payment and confirm your move-in.
                                </p>
                            </div>

                            <Button 
                                className="w-full sm:w-auto px-12 h-14 text-lg font-black bg-primary hover:bg-primary/90 text-white rounded-xl shadow-xl transition-all active:scale-[0.98]"
                                onClick={handleConfirmBooking}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (
                                    <>
                                        <Send className="mr-2 h-5 w-5" />
                                        Send Request to Host
                                    </>
                                )}
                            </Button>
                        </section>
                    </div>

                    {/* Right Column: Price Summary Sidebar */}
                    <div className="lg:col-span-5">
                        <Card className="sticky top-32 shadow-2xl border-border rounded-3xl overflow-hidden bg-card border-t-0">
                            <CardContent className="p-0">
                                <div className="p-6 flex gap-4 bg-muted/5">
                                    <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                                        <Image src={coverImage} alt="Hostel" fill className="object-cover" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-black text-sm tracking-tight">{hostel.name}</h3>
                                        <div className="flex items-center gap-1 text-[10px] font-bold">
                                            <Star className="h-3 w-3 fill-foreground" />
                                            <span>{hostel.rating || 5.0} (Verified)</span>
                                        </div>
                                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{hostel.area}, Nagpur</p>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    <div className="space-y-4">
                                        <h4 className="text-xl font-black tracking-tight">Price details</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span>Monthly Rent</span>
                                                <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span className="underline cursor-pointer">Security deposit</span>
                                                <span>₹0</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between font-black text-lg tracking-tight text-primary">
                                        <span>Total (INR)</span>
                                        <span>₹{hostel.price.toLocaleString()}</span>
                                    </div>

                                    <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5 flex items-center gap-3">
                                        <Gem className="h-5 w-5 text-primary" />
                                        <p className="text-[10px] font-black uppercase text-primary tracking-widest leading-none">Price Locked! No hidden service fees</p>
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
