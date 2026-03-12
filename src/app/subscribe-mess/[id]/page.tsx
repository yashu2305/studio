
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { 
  ChevronLeft, 
  Star, 
  Info, 
  Send,
  Loader2,
  Calendar,
  Utensils,
  MapPin,
  Gem
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { messes as localMesses } from "@/lib/data"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

export default function SubscribeMessPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [message, setMessage] = React.useState("");
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const mess = localMesses.find(m => String(m.id) === String(id));

    if (!mess) {
        return <div className="p-20 text-center font-bold">Mess service not found</div>;
    }

    const handleConfirmSubscription = async () => {
        if (!user || !db) return;
        setIsSubmitting(true);

        const subscriptionData = { 
            studentId: String(user.uid), 
            studentName: String(user.displayName || user.email?.split('@')[0] || "Student User"), 
            ownerId: String(mess.ownerUid || "demo-owner-id"),
            messId: String(mess.id), 
            messName: String(mess.name), 
            type: 'mess',
            status: 'pending', 
            price: Number(mess.price), 
            moveInDate: new Date().toISOString().split('T')[0], 
            duration: "Monthly", 
            message: message,
            createdAt: new Date().toISOString() 
        };

        addDoc(collection(db, "bookings"), subscriptionData)
            .then(() => {
                toast({ title: "Subscription Requested!", description: "The mess owner has been notified." });
                router.push("/dashboard/student");
            })
            .catch(async () => {
                const error = new FirestorePermissionError({ path: 'bookings', operation: 'create', requestResourceData: subscriptionData });
                errorEmitter.emit('permission-error', error);
            })
            .finally(() => setIsSubmitting(false));
    }

    return (
        <div className="min-h-screen bg-white pb-20">
            <header className="h-20 border-b flex items-center px-6 lg:px-20 bg-white sticky top-0 z-50">
                <Link href="/messes" className="flex items-center gap-2 text-foreground hover:bg-muted p-2 rounded-full transition-colors">
                    <ChevronLeft className="h-5 w-5" />
                </Link>
                <h1 className="text-2xl font-black font-headline text-foreground ml-4 tracking-tight">Confirm Subscription</h1>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-12 max-w-[1120px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    <div className="lg:col-span-7 space-y-12">
                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-foreground">Mess Subscription Request</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    You are requesting a monthly meal plan from {mess.name}.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 py-6 border-y border-border/50">
                                <div className="p-3 bg-primary/5 rounded-2xl">
                                    <Calendar className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-base">Plan: Monthly Standard</p>
                                    <p className="text-xs text-muted-foreground font-medium">Starting from today</p>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-xl font-black text-foreground">Message the provider</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    Mention any dietary preferences or allergies.
                                </p>
                            </div>

                            <Textarea 
                                className="min-h-[160px] rounded-2xl border-border p-4 text-base focus-visible:ring-primary/20 bg-muted/5 shadow-none"
                                placeholder='Example: "I prefer less spicy food. Do you provide breakfast options too?"'
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </section>

                        <Separator />

                        <section className="space-y-6">
                            <div className="p-6 bg-muted/20 rounded-3xl space-y-4">
                                <div className="flex items-center gap-3">
                                    <Info className="h-5 w-5 text-primary" />
                                    <h3 className="font-black text-sm">What happens next?</h3>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                                    The provider will review your request. Once accepted, your mess plan will be activated and visible on your dashboard.
                                </p>
                            </div>

                            <Button 
                                className="w-full sm:w-auto px-12 h-14 text-lg font-black bg-primary hover:bg-primary/90 text-white rounded-xl shadow-xl transition-all active:scale-[0.98]"
                                onClick={handleConfirmSubscription}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (
                                    <>
                                        <Send className="mr-2 h-5 w-5" />
                                        Request Subscription
                                    </>
                                )}
                            </Button>
                        </section>
                    </div>

                    <div className="lg:col-span-5">
                        <Card className="sticky top-32 shadow-2xl border-border rounded-3xl overflow-hidden bg-card border-t-0">
                            <CardContent className="p-0">
                                <div className="p-6 flex gap-4 bg-muted/5">
                                    <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                                        <Image src={placeholderImages.mess.src} alt="Mess" fill className="object-cover" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-black text-sm tracking-tight">{mess.name}</h3>
                                        <div className="flex items-center gap-1 text-[10px] font-bold">
                                            <Star className="h-3 w-3 fill-foreground" />
                                            <span>{mess.rating} (Top Rated)</span>
                                        </div>
                                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{mess.type} Tiffin Service</p>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    <div className="space-y-4">
                                        <h4 className="text-xl font-black tracking-tight">Price details</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span>Monthly Tiffin Plan</span>
                                                <span className="font-black">₹{mess.price.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm font-medium text-foreground">
                                                <span>Delivery Fee</span>
                                                <span className="text-green-600 font-black">FREE</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between font-black text-lg tracking-tight text-primary">
                                        <span>Total / month</span>
                                        <span>₹{mess.price.toLocaleString()}</span>
                                    </div>

                                    <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5 flex items-center gap-3">
                                        <Gem className="h-5 w-5 text-primary" />
                                        <p className="text-[10px] font-black uppercase text-primary tracking-widest leading-none">Best Price Guarantee</p>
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
