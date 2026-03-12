"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { 
    Home, 
    Utensils, 
    Sparkles, 
    CreditCard, 
    Clock, 
    CheckCircle2, 
    Loader2, 
    CalendarDays, 
    Info, 
    Receipt,
    ChevronRight,
    MapPin,
    QrCode,
    Building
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
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase"
import { collection, query, where, doc } from "firebase/firestore"
import { Booking, Hostel } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import Link from "next/link"
import placeholderImages from "@/app/lib/placeholder-images.json"

function PaymentDialog({ amount, hostelName, qrUrl }: { amount: number, hostelName: string, qrUrl?: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="h-12 px-8 rounded-xl font-black shadow-lg bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
                    <CreditCard className="mr-2 h-5 w-5"/> Process to Billing
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-3xl border-none shadow-2xl p-0 overflow-hidden">
                <DialogHeader className="p-8 bg-primary text-white">
                    <DialogTitle className="text-2xl font-black font-headline">Relocation Billing</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium">Verify move-in costs for {hostelName}.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground font-medium">Monthly Rent</span>
                            <span className="font-black text-foreground">₹{amount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground font-medium underline">Nest Easy Service Fee</span>
                            <span className="text-green-600 font-black">WAIVED</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between items-center">
                            <span className="text-lg font-black text-primary uppercase tracking-tighter">Total Due</span>
                            <span className="text-2xl font-black text-primary">₹{amount.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="p-4 bg-muted/20 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-primary/10 gap-4 min-h-[250px]">
                        {qrUrl ? (
                            <div className="relative h-48 w-48 rounded-xl overflow-hidden shadow-md">
                                <Image src={qrUrl} fill alt="Payment QR" className="object-contain bg-white" />
                            </div>
                        ) : (
                            <div className="text-center space-y-2">
                                <QrCode className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Host QR code pending...</p>
                            </div>
                        )}
                    </div>
                    <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Awaiting direct payment verification...</p>
                </div>
                <DialogFooter className="p-6 bg-muted/10 border-t">
                    <DialogClose asChild><Button variant="outline" className="w-full font-black h-11 rounded-xl">Cancel</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function BookingTracker({ booking }: { booking: Booking }) {
    const db = useFirestore();
    const docRef = useMemoFirebase(() => {
        if (!db || !booking.hostelId) return null;
        return doc(db, "hostels", String(booking.hostelId));
    }, [db, booking.hostelId]);

    const { data: hostel, isLoading: hostelLoading } = useDoc<Hostel>(docRef);
    const imageUrl = hostel?.imageUrl || hostel?.photos?.[0] || placeholderImages.hostel.src;
    const isAccepted = booking.status === 'confirmed';

    return (
        <div className="p-8 border-2 border-primary/5 rounded-[2rem] bg-muted/5 space-y-8 relative overflow-hidden group hover:border-primary/10 transition-all mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                <div className="flex gap-6 items-center">
                    <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-muted">
                        {hostelLoading ? (
                            <div className="flex items-center justify-center h-full"><Loader2 className="h-4 w-4 animate-spin opacity-20" /></div>
                        ) : (
                            <Image src={imageUrl} alt={booking.hostelName || "Hostel"} fill className="object-cover" />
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
                    {isAccepted ? 'Accepted' : 'Under Review'}
                </Badge>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 py-8 border-y border-primary/10">
                {isAccepted ? (
                    <>
                        <div className="p-4 bg-green-50 rounded-3xl border border-green-100 shadow-inner">
                            <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-black text-xl text-foreground tracking-tight">Step 2: Relocation Approved</p>
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                Great news! The host has verified your student profile. Proceed to billing to finalize your move-in.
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
                                The host is currently reviewing your application and preferences. You'll be notified via email.
                            </p>
                        </div>
                    </>
                )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-end gap-6 pt-4">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Monthly Commitment</p>
                    <p className="text-3xl font-black text-primary font-headline">₹{booking.price.toLocaleString()}</p>
                </div>
                {isAccepted && <PaymentDialog amount={booking.price} hostelName={booking.hostelName!} qrUrl={hostel?.paymentQrUrl} />}
            </div>
        </div>
    );
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("studentId", "==", user.uid));
    }, [db, user?.uid]);

    const { data: allBookings, isLoading } = useCollection<Booking>(bookingsQuery);

    const hostelBookings = React.useMemo(() => {
        return (allBookings || []).filter(b => b.type === 'hostel' || (b.hostelId && !b.type))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [allBookings]);

    return (
        <div className="p-4 sm:p-8 md:p-12 bg-background min-h-screen">
            <header className="mb-12">
                <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Nest Tracker</h1>
                <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">Active Relocation Journey</p>
            </header>
            
            <Card className="shadow-2xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-t-4 border-t-primary">
                <CardHeader className="p-10 border-b bg-muted/5">
                    <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary uppercase">
                        <Home className="h-6 w-6"/> Residency Status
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