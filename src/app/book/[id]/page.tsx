
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { 
  ChevronLeft, 
  Star, 
  Info, 
  Send,
  Gem,
  Loader2,
  Clock,
  Building,
  CreditCard,
  CheckCircle2,
  MessageCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { hostels as localHostels } from "@/lib/data"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import type { Hostel } from "@/lib/types"
import { ReviewFormDialog } from "@/components/review-form-dialog"
import { useLanguage } from "@/components/language-provider"

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function RequestToBookPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useUser();
    const db = useFirestore();
    const { t } = useLanguage();
    const { toast } = useToast();
    const [message, setMessage] = React.useState("");
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isSuccess, setIsSuccess] = React.useState(false);

    const localHostel = localHostels.find(h => String(h.id) === String(id));
    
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

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
                <div className="max-w-md space-y-10 animate-in fade-in zoom-in duration-700">
                    <div className="mx-auto h-24 w-24 bg-green-50 rounded-full flex items-center justify-center text-green-600 shadow-inner">
                        <CheckCircle2 className="h-12 w-12" />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black tracking-tight">Booking Requested!</h1>
                        <p className="text-lg text-muted-foreground font-medium leading-relaxed">
                            Payment authorized. The owner of <strong>{hostel.name}</strong> has been notified and will verify your stay shortly.
                        </p>
                    </div>
                    
                    <div className="p-8 border-2 border-dashed border-primary/10 rounded-[2.5rem] bg-muted/5 space-y-6">
                        <div className="flex items-center justify-center gap-3 text-primary">
                            <MessageCircle className="h-5 w-5" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Help the Community</span>
                        </div>
                        <p className="text-sm font-bold text-foreground">While you wait, would you like to rate your communication experience so far?</p>
                        <ReviewFormDialog 
                            propertyId={String(hostel.id)} 
                            propertyName={hostel.name}
                            trigger={
                                <Button className="w-full h-12 rounded-xl font-black bg-primary text-white shadow-lg">
                                    Leave Initial Feedback
                                </Button>
                            }
                        />
                    </div>

                    <div className="flex flex-col gap-4">
                        <Button asChild variant="outline" className="h-12 rounded-xl font-black border-primary/20 text-primary hover:bg-primary/5">
                            <Link href="/dashboard/student">Go to Nest Tracker</Link>
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    const handlePayment = async () => {
        if (!user) return;
        setIsSubmitting(true);

        try {
            const res = await fetch('/api/payment/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    price: hostel.price,
                    hostelId: hostel.id,
                    ownerId: hostel.ownerUid || "demo-owner-id"
                })
            });
            const order = await res.json();

            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_your_key_id",
                amount: order.amount,
                currency: order.currency,
                name: "NestEase",
                description: `Booking for ${hostel.name}`,
                order_id: order.id,
                handler: async function (response: any) {
                    const verifyRes = await fetch('/api/payment/verify', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            bookingDetails: {
                                studentId: user.uid,
                                hostelId: hostel.id,
                                ownerId: hostel.ownerUid || "demo-owner-id",
                                hostelName: hostel.name,
                                totalAmount: order.totalAmount,
                                commission: order.commission,
                                message: message
                            }
                        })
                    });

                    const result = await verifyRes.json();
                    if (result.success) {
                        toast({ title: "Booking Confirmed!", description: "Your stay has been secured successfully." });
                        setIsSuccess(true);
                    } else {
                        toast({ variant: "destructive", title: "Payment Failed", description: "Verification failed." });
                    }
                },
                prefill: {
                    name: user.displayName || "",
                    email: user.email || "",
                },
                theme: { color: "#FF385C" },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error("Payment Error:", error);
            toast({ variant: "destructive", title: "Payment Stalled", description: "Could not initiate checkout." });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen bg-white pb-20">
            <header className="h-20 border-b flex items-center px-6 lg:px-20 bg-white sticky top-0 z-50">
                <Link href={`/hostels/${id}`} className="flex items-center gap-2 text-foreground hover:bg-muted p-2 rounded-full transition-colors">
                    <ChevronLeft className="h-5 w-5" />
                </Link>
                <h1 className="text-2xl font-black font-headline text-foreground ml-4 tracking-tight">Checkout</h1>
            </header>

            <main className="container mx-auto px-6 lg:px-20 py-12 max-w-[1120px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    <div className="lg:col-span-7 space-y-12">
                        <section className="space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-foreground">Secure your nest</h2>
                                <p className="text-sm text-muted-foreground font-medium">
                                    Finalize your relocation with a secure payment via Razorpay.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 py-6 border-y border-border/50">
                                <div className="p-3 bg-primary/5 rounded-2xl">
                                    <CreditCard className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-black text-base">Instant Confirmation</p>
                                    <p className="text-xs text-muted-foreground font-medium">Your bed is reserved immediately after payment</p>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-6">
                            <h2 className="text-xl font-black text-foreground">Message the host</h2>
                            <Textarea 
                                className="min-h-[120px] rounded-2xl border-border p-4 text-base bg-muted/5 shadow-none"
                                placeholder='Example: "I am a VNIT student arriving on Aug 1st..."'
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </section>

                        <Button 
                            className="w-full sm:w-auto px-12 h-14 text-lg font-black bg-primary hover:bg-primary/90 text-white rounded-xl shadow-xl transition-all active:scale-[0.98]"
                            onClick={handlePayment}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Pay & Book Now"}
                        </Button>
                    </div>

                    <div className="lg:col-span-5">
                        <Card className="shadow-2xl border-border rounded-3xl overflow-hidden bg-card">
                            <CardContent className="p-0">
                                <div className="p-6 flex gap-4 bg-muted/5">
                                    <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-muted flex items-center justify-center">
                                        <Building className="h-10 w-10 text-muted-foreground/20" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-sm tracking-tight">{hostel.name}</h3>
                                        <div className="flex items-center gap-1 text-[10px] font-bold">
                                            <Star className="h-3 w-3 fill-foreground" />
                                            <span>4.9 Verified</span>
                                        </div>
                                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{hostel.area}, Nagpur</p>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    <div className="space-y-4">
                                        <h4 className="text-xl font-black tracking-tight">Price details</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm font-medium">
                                                <span>Monthly Rent</span>
                                                <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm font-medium">
                                                <span>Platform Fee (10%)</span>
                                                <span className="font-black">₹{(hostel.price * 0.1).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between font-black text-lg tracking-tight text-primary">
                                        <span>Total (INR)</span>
                                        <span>₹{(hostel.price * 1.1).toLocaleString()}</span>
                                    </div>

                                    <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5 flex items-center gap-3">
                                        <Gem className="h-5 w-5 text-primary" />
                                        <p className="text-[10px] font-black uppercase text-primary tracking-widest leading-none">Marketplace Price Protection</p>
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
