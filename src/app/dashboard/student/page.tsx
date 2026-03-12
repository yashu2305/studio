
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
    XCircle, 
    Loader2, 
    MapPin, 
    CalendarDays, 
    Info, 
    Bell, 
    Receipt,
    ChevronRight,
    Send,
    ShieldCheck,
    Gem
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
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { Booking } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

const demoMenu = {
    Monday: { Lunch: "Rajma Chawal, Salad", Dinner: "Paneer Butter Masala, Roti" },
    Tuesday: { Lunch: "Kadhi Pakoda, Rice", Dinner: "Aloo Gobi, Roti" },
    Wednesday: { Lunch: "Chole Bhature", Dinner: "Mix Veg, Roti" },
    Thursday: { Lunch: "Veg Pulao, Raita", Dinner: "Dal Makhani, Roti" },
    Friday: { Lunch: "Sambhar, Rice, Papad", Dinner: "Bhindi Masala, Roti" },
    Saturday: { Lunch: "Aloo Paratha, Curd", Dinner: "Veg Biryani, Raita" },
    Sunday: { Lunch: "Special Thali", Dinner: "Pasta, Garlic Bread" },
}

function MenuDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="flex-1 font-black shadow-sm h-10">
                    <CalendarDays className="mr-2 h-4 w-4" /> Weekly Menu
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl mx-4 border-none shadow-2xl">
                <DialogHeader className="p-6 sm:p-8 border-b bg-muted/10">
                    <DialogTitle className="flex items-center gap-3 font-headline text-xl sm:text-2xl font-black text-primary">
                        <Utensils className="h-6 w-6 text-primary"/> Nagpur Tiffins Menu
                    </DialogTitle>
                    <DialogDescription className="text-sm font-medium">Standard Veg Thali - Weekly Rotation</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6 sm:p-8">
                    <div className="space-y-6">
                        {Object.entries(demoMenu).map(([day, meals]) => (
                            <div key={day} className="group">
                                 <h4 className="font-black text-[10px] uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-primary" /> {day}
                                 </h4>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-muted/20 border border-primary/5 rounded-2xl group-hover:bg-muted/30 transition-colors">
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Lunch</p>
                                        <p className="text-sm font-bold text-primary">{meals.Lunch}</p>
                                    </div>
                                    <div className="border-t sm:border-t-0 sm:border-l border-primary/10 pt-4 sm:pt-0 sm:pl-4">
                                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Dinner</p>
                                        <p className="text-sm font-bold text-primary">{meals.Dinner}</p>
                                    </div>
                                 </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-6 border-t bg-muted/5">
                    <DialogClose asChild><Button variant="outline" className="w-full sm:w-auto font-black">Close Menu</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function MessDetailsDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex-1 font-black shadow-sm h-10 border-primary/10">
                    <Info className="mr-2 h-4 w-4" /> Details
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl shadow-2xl mx-4 border-none">
                <DialogHeader className="pb-4">
                    <DialogTitle className="font-headline text-2xl font-black text-primary">Mess Subscription</DialogTitle>
                    <DialogDescription>Overview of your active meal plan at Nagpur Tiffins.</DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5">
                            <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Starting Date</p>
                            <p className="font-bold text-primary">01 Aug 2024</p>
                        </div>
                        <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5">
                            <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Ending Date</p>
                            <p className="font-bold text-primary">31 Aug 2024</p>
                        </div>
                    </div>

                    <div className="p-5 bg-primary/[0.03] border border-primary/10 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-full text-green-600">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-primary">Payment Status</p>
                                <p className="text-[10px] text-muted-foreground">ID: TXN-99281023</p>
                            </div>
                        </div>
                        <Badge className="bg-green-600 font-black text-[10px]">PAID & VERIFIED</Badge>
                    </div>

                    <div className="space-y-3">
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                            <Bell className="h-3 w-3 text-primary" /> Upcoming Reminders
                        </p>
                        <div className="space-y-2">
                            <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-100 rounded-xl">
                                <Clock className="h-4 w-4 text-yellow-600 shrink-0" />
                                <p className="text-xs font-bold text-yellow-800 leading-tight">Plan Renewal due in 5 days.</p>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-muted/10 border border-primary/5 rounded-xl">
                                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                                <p className="text-xs font-medium text-muted-foreground leading-tight">Rate Monday's special to earn Neat Points.</p>
                            </div>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button className="w-full h-11 font-black">Close Portal</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function PaymentDialog({ title, amount }: { title: string, amount: number }) {
    const [step, setStep] = React.useState<'billing' | 'pay'>('billing');

    return (
        <Dialog onOpenChange={(open) => !open && setStep('billing')}>
            <DialogTrigger asChild>
                <Button className="w-full h-12 font-black shadow-xl bg-primary hover:bg-primary/90 text-white rounded-2xl scale-[1.02] transition-all hover:scale-105">
                    <Receipt className="mr-2 h-5 w-5"/> 
                    Process to Billing
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-[2.5rem] mx-4 border-none shadow-2xl p-0 overflow-hidden">
                <div className="p-8">
                    {step === 'billing' ? (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                            <div className="space-y-2">
                                <DialogTitle className="font-headline text-3xl font-black text-primary tracking-tight">Billing Summary</DialogTitle>
                                <DialogDescription className="font-medium text-muted-foreground">Review your monthly relocation costs for {title}.</DialogDescription>
                            </div>

                            <div className="space-y-4">
                                <div className="p-6 bg-muted/20 rounded-3xl space-y-4">
                                    <div className="flex justify-between items-center text-sm font-bold text-foreground">
                                        <span>Monthly Rent</span>
                                        <span>₹{amount?.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                                        <span>Security Deposit</span>
                                        <span className="text-green-600 font-bold">₹0</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                                        <span>Nest Easy Service Fee</span>
                                        <span className="text-green-600 font-bold">Free</span>
                                    </div>
                                    <Separator className="bg-primary/10" />
                                    <div className="flex justify-between items-center text-xl font-black text-primary">
                                        <span>Total Amount</span>
                                        <span>₹{amount?.toLocaleString()}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-4 bg-primary/[0.03] rounded-2xl border border-primary/10">
                                    <ShieldCheck className="h-5 w-5 text-primary" />
                                    <p className="text-[10px] font-black uppercase text-primary tracking-widest leading-tight">Payment is protected by Nest Easy Escrow.</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Button className="w-full h-14 text-lg font-black bg-primary rounded-xl shadow-lg" onClick={() => setStep('pay')}>
                                    Confirm & Pay
                                </Button>
                                <DialogClose asChild>
                                    <Button variant="ghost" className="w-full h-10 font-bold text-muted-foreground">Cancel</Button>
                                </DialogClose>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                            <div className="space-y-2 text-center">
                                <DialogTitle className="font-headline text-2xl font-black text-primary">Complete Payment</DialogTitle>
                                <p className="text-sm font-medium text-muted-foreground">Scan the QR code below using any UPI app.</p>
                            </div>
                            
                            <div className="flex flex-col items-center justify-center p-8 bg-muted/10 rounded-[3rem] border-2 border-dashed border-primary/10">
                                <div className="relative p-2 bg-white rounded-3xl shadow-sm">
                                    <Image src={placeholderImages.qrCode.src} width={220} height={220} alt="QR" className="rounded-2xl" />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                                        <Gem className="h-20 w-20 text-primary" />
                                    </div>
                                </div>
                                <div className="mt-6 flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full">
                                    <Clock className="h-3.5 w-3.5 animate-pulse" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Waiting for payment...</span>
                                </div>
                            </div>

                            <Button variant="outline" className="w-full h-12 font-black rounded-xl" onClick={() => setStep('billing')}>
                                Back to Summary
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    const bookingQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("studentId", "==", user.uid));
    }, [db, user?.uid]);

    const { data: latestBookings, loading } = useCollection<Booking>(bookingQuery);
    
    // Find the best booking to show: Prioritize newest confirmed ones, then absolute newest.
    const booking = React.useMemo(() => {
        if (!latestBookings || latestBookings.length === 0) return null;
        
        // Sort all bookings by creation date descending first to handle multiple historical entries
        const sorted = [...latestBookings].sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA;
        });

        // Prefer the most recent confirmed booking
        const latestConfirmed = sorted.find(b => b.status === 'confirmed');
        if (latestConfirmed) return latestConfirmed;

        // Otherwise return the most recent request (pending or rejected)
        return sorted[0];
    }, [latestBookings]);

    const getStatusUI = (status: string) => {
        switch (status) {
            case 'confirmed': return { icon: <CheckCircle2 className="h-5 w-5 text-green-500" />, badge: "Request Accepted", color: "text-green-600", description: "You can now process to billing and move in." };
            case 'rejected': return { icon: <XCircle className="h-5 w-5 text-destructive" />, badge: "Request Declined", color: "text-destructive", description: "The host has declined your request." };
            default: return { icon: <Clock className="h-5 w-5 text-yellow-500" />, badge: "Request Sent", color: "text-yellow-600", description: "Waiting for host approval..." };
        }
    };

    return (
        <div className="p-4 sm:p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-8 sm:mb-12">
                <div className="space-y-1">
                    <h1 className="text-3xl sm:text-4xl font-headline font-black text-primary tracking-tight leading-none">Relocation Dashboard</h1>
                    <p className="text-muted-foreground text-sm font-medium">Tracking your stay and relocation status in real-time.</p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 sm:gap-10">
                 <Card className="xl:col-span-2 flex flex-col shadow-2xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-t-4 border-t-primary">
                    <CardHeader className="p-6 sm:p-10 border-b bg-muted/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <Home className="h-6 w-6"/> Residency Tracker
                            </CardTitle>
                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest mt-1">
                                {booking ? `Property: ${booking.hostelName}` : "Find a nest to start your journey"}
                            </CardDescription>
                        </div>
                        {booking && (
                            <Badge variant="outline" className={`bg-white font-black text-[10px] px-4 py-1.5 rounded-full uppercase border-primary/10 shadow-sm`}>
                                {booking.status === 'confirmed' ? 'ACCEPTED' : booking.status}
                            </Badge>
                        )}
                    </CardHeader>
                    <CardContent className="flex-grow p-6 sm:p-10">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24 gap-4">
                                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Syncing relocation data...</p>
                            </div>
                        ) : booking ? (
                            <div className="space-y-10">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-8 bg-muted/10 border border-primary/5 rounded-[2.5rem] gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className="p-5 bg-background rounded-3xl shadow-sm border border-primary/5">
                                            {getStatusUI(booking.status).icon}
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase text-muted-foreground tracking-widest mb-1">Current Progress</p>
                                            <span className={`font-black text-2xl ${getStatusUI(booking.status).color}`}>{getStatusUI(booking.status).badge}</span>
                                            <p className="text-[10px] font-medium text-muted-foreground mt-1 max-w-[200px] leading-relaxed">{getStatusUI(booking.status).description}</p>
                                        </div>
                                    </div>
                                    <div className="sm:text-right space-y-1">
                                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Lease Target</p>
                                        <div className="flex items-center gap-2 font-black text-primary text-lg">
                                            <CalendarDays className="h-5 w-5" />
                                            <span>{booking.duration}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-8">
                                        <div className="space-y-2">
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                                                <MapPin className="h-3 w-3 text-primary" /> Location
                                            </p>
                                            <p className="text-2xl font-black text-primary leading-none">
                                                {booking.hostelName}
                                            </p>
                                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-tight">Premium Student Housing • Nagpur</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                                                <Send className="h-3 w-3 text-primary" /> Proposed Move-in
                                            </p>
                                            <p className="text-2xl font-black text-primary">{booking.moveInDate}</p>
                                            <p className="text-[10px] font-bold text-primary italic">Inquiry submitted on {new Date(booking.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="p-10 bg-primary/[0.02] rounded-[3rem] border border-primary/10 flex flex-col justify-center text-center shadow-inner">
                                         <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground mb-2">Monthly Relocation Fee</p>
                                         <p className="text-5xl font-black text-primary tracking-tighter">₹{booking.price?.toLocaleString()}</p>
                                         <div className="mt-4 flex items-center justify-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">Verified Price Integrity</p>
                                         </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-20 sm:py-24 bg-muted/10 rounded-[3rem] border-2 border-dashed border-primary/10">
                                <div className="bg-white h-20 w-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-sm border border-primary/5">
                                    <Home className="h-10 w-10 text-muted-foreground/20" />
                                </div>
                                <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">No Active Relocation</p>
                                <p className="text-xs text-muted-foreground mt-2 mb-10 max-w-[240px] mx-auto leading-relaxed">Ready to find your perfect student home in Nagpur? Start your search below.</p>
                                <Button asChild className="rounded-xl px-10 font-black shadow-lg h-12 transition-all active:scale-95">
                                    <a href="/hostel-search">Explore Verified Nests</a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                    {booking?.status === 'confirmed' && (
                        <CardFooter className="p-6 sm:p-10 pt-0">
                            <PaymentDialog title={booking.hostelName} amount={booking.price} />
                        </CardFooter>
                    )}
                </Card>

                <div className="space-y-8 sm:space-y-10">
                    <Card className="shadow-xl border-primary/5 rounded-[2rem] overflow-hidden bg-card border-l-4 border-l-orange-400">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <Utensils className="h-4 w-4" /> Active Mess Plan
                            </CardTitle>
                            <Badge className="bg-orange-100 text-orange-700 border-none font-black text-[8px] h-4">VEG</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-14 w-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-inner shrink-0">
                                    <Utensils className="h-7 w-7" />
                                </div>
                                <div>
                                    <p className="text-base font-black text-primary">Nagpur Tiffins</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Standard Student Thali</p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3">
                                <MenuDialog />
                                <MessDetailsDialog />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl border-primary/5 rounded-[2rem] overflow-hidden bg-card border-l-4 border-l-primary">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <Sparkles className="h-4 w-4" /> Smart Matcher
                            </CardTitle>
                            <Badge variant="outline" className="text-[8px] font-black h-4 px-1.5 uppercase border-primary/20">AI LIVE</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <p className="text-xs text-muted-foreground font-medium mb-6 leading-relaxed">Our AI found 3 compatible roommates in your area sharing similar study habits.</p>
                            <Button variant="outline" className="w-full font-black shadow-sm h-11 border-primary/20 group rounded-xl" asChild>
                                <a href="/roommate-finder">
                                    View AI Matches <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </a>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
