
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { 
    Home, 
    CreditCard, 
    Clock, 
    CheckCircle2, 
    Loader2, 
    CalendarDays, 
    MapPin,
    Building,
    ShieldCheck,
    Zap,
    MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase"
import { collection, query, where, doc } from "firebase/firestore"
import { Booking, Hostel } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { ReviewFormDialog } from "@/components/review-form-dialog"

declare global {
  interface Window {
    Razorpay: any;
  }
}

function PaymentDialog({ booking, amount, hostelName }: { booking: Booking, amount: number, hostelName: string }) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const { user } = useUser();
    const { toast } = useToast();

    const handlePayment = async () => {
        if (!user) return;
        
        if (typeof window === 'undefined' || !window.Razorpay) {
            toast({ 
                variant: "destructive", 
                title: "Payment System Offline", 
                description: "The payment gateway is still loading. Please refresh and try again in a few seconds." 
            });
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await fetch('/api/payment/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    price: amount,
                    hostelId: booking.hostelId,
                    ownerId: booking.ownerId
                })
            });

            if (!res.ok) throw new Error("Failed to create order");
            const order = await res.json();

            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_your_key_id",
                amount: order.amount,
                currency: order.currency,
                name: "NestEase Billing",
                description: `Relocation payment for ${hostelName}`,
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
                                hostelId: booking.hostelId,
                                ownerId: booking.ownerId,
                                hostelName: hostelName,
                                totalAmount: order.totalAmount,
                                commission: order.commission,
                            }
                        })
                    });

                    const result = await verifyRes.json();
                    if (result.success) {
                        toast({ title: "Relocation Finalized", description: "Your payment was successful and stay is secured." });
                        window.location.reload(); 
                    } else {
                        toast({ variant: "destructive", title: "Payment Verification Failed", description: "We couldn't verify your transaction. Please contact support." });
                    }
                },
                prefill: {
                    name: user.displayName || "",
                    email: user.email || "",
                },
                theme: { color: "#FF385C" },
                modal: {
                    ondismiss: function() {
                        setIsSubmitting(false);
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error("Payment Flow Error:", error);
            toast({ variant: "destructive", title: "Billing Error", description: "Could not initiate payment. Please check your connection." });
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="h-12 px-8 rounded-xl font-black shadow-lg bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
                    <CreditCard className="mr-2 h-5 w-5"/> Process to Billing
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden bg-white">
                <DialogHeader className="p-8 bg-primary text-white">
                    <DialogTitle className="text-2xl font-black font-headline tracking-tight">NestEase Billing</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium">Secure your student residency for {hostelName}.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground font-medium">Monthly Rent</span>
                            <span className="font-black text-foreground">₹{amount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground font-medium">Marketplace Commission (10%)</span>
                            <span className="text-foreground font-black">₹{(amount * 0.1).toLocaleString()}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between items-center">
                            <span className="text-lg font-black text-primary uppercase tracking-tighter">Total Due</span>
                            <span className="text-3xl font-black text-primary">₹{(amount * 1.1).toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="p-5 bg-muted/20 rounded-2xl border-2 border-dashed border-primary/10 space-y-4">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Buyer Protection Enabled</p>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">Your payment is held in escrow and only released to the owner after your verified check-in.</p>
                    </div>

                    <Button 
                        onClick={handlePayment} 
                        disabled={isSubmitting}
                        className="w-full h-14 rounded-2xl font-black text-lg bg-primary shadow-xl hover:scale-[1.02] transition-transform active:scale-[0.98]"
                    >
                        {isSubmitting ? (
                            <><Loader2 className="h-6 w-6 animate-spin mr-2" /> Initializing Gateway...</>
                        ) : "Pay & Secure Nest"}
                    </Button>
                    
                    <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-50">Powered by Razorpay Secure</p>
                </div>
                <DialogFooter className="p-4 bg-muted/5 border-t">
                    <DialogClose asChild><Button variant="ghost" className="w-full font-black h-10 rounded-xl text-muted-foreground">Cancel Transaction</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function BookingTracker({ booking }: { booking: Booking }) {
    const db = useFirestore();
    const { t } = useLanguage();
    const docRef = useMemoFirebase(() => {
        if (!db || !booking.hostelId) return null;
        return doc(db, "hostels", String(booking.hostelId));
    }, [db, booking.hostelId]);

    const { data: hostel, isLoading: hostelLoading } = useDoc<Hostel>(docRef);
    const isAccepted = booking.status === 'confirmed';

    return (
        <div className="p-8 border-2 border-primary/5 rounded-[2rem] bg-muted/5 space-y-8 relative overflow-hidden group hover:border-primary/10 transition-all mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                <div className="flex gap-6 items-center">
                    <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-muted flex items-center justify-center">
                        {hostelLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin opacity-20" />
                        ) : (
                            <Building className="h-10 w-10 text-muted-foreground/20" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-3xl font-black text-primary font-headline tracking-tighter">{booking.hostelName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                                <MapPin className="h-3 w-3" /> {hostel?.area || "Nagpur"}
                            </p>
                            <span className="text-muted-foreground opacity-30">|</span>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                                <CalendarDays className="h-3 w-3" /> {new Date(booking.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>
                <Badge className={`h-8 px-4 rounded-full font-black text-[10px] tracking-widest uppercase border-none shadow-sm ${isAccepted ? 'bg-green-600 text-white' : 'bg-primary/10 text-primary'}`}>
                    {isAccepted ? 'Ready for Payment' : 'Request Pending'}
                </Badge>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 py-8 border-y border-primary/10">
                {isAccepted ? (
                    <>
                        <div className="p-4 bg-green-50 rounded-3xl border border-green-100 shadow-inner">
                            <Zap className="h-8 w-8 text-green-600" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-black text-xl text-foreground tracking-tight">Step 2: Relocation Authorized</p>
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                Great news! The owner has verified your profile. Complete the billing below to finalize your booking and receive check-in details.
                            </p>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="p-4 bg-primary/5 rounded-3xl border border-primary/10 shadow-inner">
                            <Clock className="h-8 w-8 text-primary" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-black text-xl text-foreground tracking-tight">Step 1: Request Under Review</p>
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                The owner is currently reviewing your student profile and move-in preferences. We'll alert you as soon as they approve.
                            </p>
                        </div>
                    </>
                )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-end gap-6 pt-4">
                <div className="space-y-4">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Base Rent</p>
                        <p className="text-3xl font-black text-primary font-headline">₹{booking.price.toLocaleString()}</p>
                    </div>
                    {isAccepted && (
                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                            <p className="text-[9px] font-black uppercase text-primary tracking-widest mb-2">{t("monthly_feedback")}</p>
                            <ReviewFormDialog 
                                propertyId={String(booking.hostelId)} 
                                propertyName={String(booking.hostelName)}
                                trigger={
                                    <Button variant="outline" size="sm" className="h-8 rounded-lg font-black text-[10px] uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5 transition-all">
                                        <MessageCircle className="h-3 w-3 mr-2" /> {t("rate_your_stay")}
                                    </Button>
                                }
                            />
                        </div>
                    )}
                </div>
                {isAccepted && <PaymentDialog booking={booking} amount={booking.price} hostelName={booking.hostelName!} />}
            </div>
        </div>
    );
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const { t } = useLanguage();

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("studentId", "==", user.uid));
    }, [db, user?.uid]);

    const { data: allBookings, isLoading } = useCollection<Booking>(bookingsQuery);

    const hostelBookings = React.useMemo(() => {
        return (allBookings || [])
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [allBookings]);

    return (
        <div className="p-4 sm:p-8 md:p-12 bg-background min-h-screen">
            <header className="mb-12">
                <h1 className="text-4xl font-headline font-black text-primary tracking-tight">{t("student_dashboard_title")}</h1>
                <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">{t("student_dashboard_subtitle")}</p>
            </header>
            
            <Card className="shadow-2xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-t-4 border-t-primary">
                <CardHeader className="p-10 border-b bg-muted/5">
                    <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary uppercase">
                        <Home className="h-6 w-6"/> {t("residency_status")}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-10">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing history...</p>
                        </div>
                    ) : hostelBookings.length > 0 ? (
                        hostelBookings.map((booking) => <BookingTracker key={booking.id} booking={booking} />)
                    ) : (
                        <div className="text-center py-24 space-y-6">
                            <div className="h-24 w-24 bg-muted/10 rounded-[2rem] flex items-center justify-center mx-auto border-2 border-dashed border-primary/10">
                                <Building className="h-10 w-10 text-muted-foreground/20" />
                            </div>
                            <p className="text-xl font-black text-primary tracking-tight">No active requests</p>
                            <Button asChild className="rounded-xl font-black h-12 px-8">
                                <Link href="/hostel-search">Find Your New Nest</Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
