"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Home, Utensils, Sparkles, CreditCard, Clock, CheckCircle2, XCircle, Loader2, MapPin, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where, addDoc } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { Booking } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

function PaymentDialog({ title, amount }: { title: string, amount: number }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full h-11 font-bold shadow-lg"><CreditCard className="mr-2 h-4 w-4"/>Pay Monthly Rent (₹{amount})</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-3xl">
                <DialogHeader>
                <DialogTitle className="font-headline text-2xl font-black text-primary">Secure Payment</DialogTitle>
                <DialogDescription>Scan the UPI QR code to complete your payment for {title}.</DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-8 bg-muted/10 rounded-2xl border-2 border-dashed border-primary/10">
                    <Image src={placeholderImages.qrCode.src} width={250} height={250} alt="QR" className="rounded-xl shadow-md" />
                </div>
                <p className="text-center text-xs text-muted-foreground italic font-medium animate-pulse">Encryption active. Waiting for bank confirmation...</p>
            </DialogContent>
        </Dialog>
    )
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const hasAutoSeeded = React.useRef(false);

    const bookingQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("studentUid", "==", user.uid));
    }, [db, user?.uid]);

    const { data: latestBookings, loading } = useCollection<Booking>(bookingQuery);
    
    // Auto-seed the requested Vidarbha PG status if no bookings exist
    React.useEffect(() => {
        if (!loading && latestBookings !== null && !hasAutoSeeded.current && user?.uid && db) {
            const vidarbhaExists = latestBookings.some(b => b.hostelName === "Vidarbha PG");
            
            if (!vidarbhaExists && latestBookings.length === 0) {
                hasAutoSeeded.current = true;
                const demoBooking = {
                    studentUid: String(user.uid),
                    studentName: String(user.displayName || user.email?.split('@')[0] || "Student User"),
                    ownerUid: String(user.uid), // DEMO: Associated with self for testing visibility
                    hostelId: 2,
                    hostelName: "Vidarbha PG",
                    status: 'confirmed',
                    price: 12000,
                    moveInDate: "2026-02-10", // 10-02-2026
                    duration: "1 Year",
                    preferences: { 
                        cleanliness: "Very important", 
                        noiseLevel: "Moderate", 
                        studyHabits: "Regular", 
                        interests: "Tech, Reading", 
                        sleepSchedule: "Night Owl" 
                    },
                    createdAt: new Date().toISOString(),
                };

                addDoc(collection(db, "bookings"), demoBooking).catch(() => {});
            }
        }
    }, [latestBookings, loading, user?.uid, db]);

    const booking = React.useMemo(() => {
        if (!latestBookings || latestBookings.length === 0) return null;
        return [...latestBookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    }, [latestBookings]);

    const getStatusUI = (status: string) => {
        switch (status) {
            case 'confirmed': return { icon: <CheckCircle2 className="h-5 w-5 text-green-500" />, badge: "Confirmed", variant: "default" as const };
            case 'rejected': return { icon: <XCircle className="h-5 w-5 text-destructive" />, badge: "Rejected", variant: "destructive" as const };
            default: return { icon: <Clock className="h-5 w-5 text-yellow-500" />, badge: "Pending", variant: "secondary" as const };
        }
    };

    return (
        <div className="p-8 md:p-12 bg-muted/[0.03] min-h-[calc(100vh-60px)]">
            <header className="mb-12">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Student Dashboard</h1>
                    <p className="text-muted-foreground text-sm font-medium">Tracking your transition to a new city.</p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                 <Card className="xl:col-span-2 flex flex-col shadow-2xl border-primary/5 rounded-3xl overflow-hidden bg-card border-t-4 border-t-primary">
                    <CardHeader className="p-8 border-b bg-muted/5 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <Home className="h-6 w-6"/> Relocation Tracker
                            </CardTitle>
                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest mt-1">Live from Vidarbha PG</CardDescription>
                        </div>
                        <Badge variant="outline" className="animate-pulse bg-green-50 text-green-700 border-green-200 text-[10px] font-black">ACTIVE</Badge>
                    </CardHeader>
                    <CardContent className="flex-grow p-8">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Syncing relocation data...</p>
                            </div>
                        ) : booking ? (
                            <div className="space-y-8">
                                <div className="flex items-center justify-between p-6 bg-primary/[0.03] border border-primary/10 rounded-2xl">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-background rounded-xl shadow-sm border border-primary/5">
                                            {getStatusUI(booking.status).icon}
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Residency Status</p>
                                            <span className="font-black text-xl text-primary">{getStatusUI(booking.status).badge}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-black text-muted-foreground uppercase mb-1">Stay Length</p>
                                        <Badge variant="secondary" className="px-3 py-1 font-black">{booking.duration}</Badge>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-8">
                                        <div className="space-y-2">
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                                                <MapPin className="h-3 w-3" /> Property Details
                                            </p>
                                            <p className="text-2xl font-black text-primary leading-tight">
                                                {booking.hostelName}
                                            </p>
                                            <p className="text-xs font-medium text-muted-foreground">Premium Single Occupancy • Sitabuldi, Nagpur</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                                                <CalendarDays className="h-3 w-3" /> Confirmed Move-in
                                            </p>
                                            <p className="text-2xl font-black text-primary">10 Feb 2026</p>
                                            <p className="text-[10px] font-bold text-green-600 bg-green-50 w-fit px-2 py-0.5 rounded uppercase">Room Reserved</p>
                                        </div>
                                    </div>
                                    <div className="p-8 bg-muted/20 rounded-3xl border border-primary/5 flex flex-col justify-center text-center">
                                         <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground mb-2">Monthly Subscription</p>
                                         <p className="text-5xl font-black text-primary tracking-tighter">₹{booking.price?.toLocaleString()}</p>
                                         <div className="mt-4 space-y-1">
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">Includes: Wi-Fi, Water, Power</p>
                                            <p className="text-[10px] font-medium text-primary italic">No hidden charges</p>
                                         </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-24 bg-muted/10 rounded-3xl border-2 border-dashed border-primary/10">
                                <Home className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                                <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">No Active Relocation</p>
                                <p className="text-xs text-muted-foreground mt-2 mb-8">Ready to find your perfect student home?</p>
                                <Button asChild variant="outline" className="rounded-xl border-primary/20 px-10 font-black shadow-sm h-12">
                                    <a href="/hostel-search">Explore Verified Hostels</a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                    {booking?.status === 'confirmed' && (
                        <CardFooter className="p-8 pt-0">
                            <PaymentDialog title={booking.hostelName} amount={booking.price} />
                        </CardFooter>
                    )}
                </Card>

                <div className="space-y-10">
                    <Card className="shadow-xl border-primary/5 rounded-3xl overflow-hidden bg-card border-l-4 border-l-orange-400">
                        <CardHeader className="p-6 border-b bg-muted/5">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <Utensils className="h-4 w-4" /> Active Mess Plan
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-12 w-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shadow-inner">
                                    <Utensils className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-primary">Nagpur Tiffins</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Standard Veg Thali</p>
                                </div>
                            </div>
                            <Button variant="secondary" className="w-full font-black shadow-sm h-10">View Weekly Menu</Button>
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl border-primary/5 rounded-3xl overflow-hidden bg-card border-l-4 border-l-primary">
                        <CardHeader className="p-6 border-b bg-muted/5">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <Sparkles className="h-4 w-4" /> Smart Matcher
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <p className="text-xs text-muted-foreground font-medium mb-6 leading-relaxed">Our AI found 3 compatible roommates at Vidarbha PG sharing your study habits.</p>
                            <Button variant="outline" className="w-full font-black shadow-sm h-10 border-primary/20" asChild>
                                <a href="/roommate-finder">View AI Matches</a>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
