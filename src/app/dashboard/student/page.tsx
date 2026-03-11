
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
    ChevronRight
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
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where, addDoc } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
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
            <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl mx-4">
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
            <DialogContent className="rounded-3xl shadow-2xl mx-4">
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
                                <p className="text-xs font-medium text-muted-foreground leading-tight">Rate Monday's special to earn Nest Points.</p>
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
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full h-11 font-bold shadow-lg"><CreditCard className="mr-2 h-4 w-4"/>Pay Monthly Rent (₹{amount})</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-3xl mx-4">
                <DialogHeader>
                <DialogTitle className="font-headline text-2xl font-black text-primary">Secure Payment</DialogTitle>
                <DialogDescription>Scan the UPI QR code to complete your payment for {title}.</DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-8 bg-muted/10 rounded-2xl border-2 border-dashed border-primary/10">
                    <Image src={placeholderImages.qrCode.src} width={250} height={250} alt="QR" className="rounded-xl shadow-md" />
                </div>
                <p className="text-center text-xs text-muted-foreground italic font-medium animate-pulse">Encryption active. Waiting for confirmation...</p>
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
    
    React.useEffect(() => {
        if (!loading && latestBookings !== null && !hasAutoSeeded.current && user?.uid && db) {
            const vidarbhaExists = latestBookings.some(b => b.hostelName === "Vidarbha PG");
            
            if (!vidarbhaExists && latestBookings.length === 0) {
                hasAutoSeeded.current = true;
                const demoBooking = {
                    studentUid: String(user.uid),
                    studentName: String(user.displayName || user.email?.split('@')[0] || "Student User"),
                    ownerUid: "demo-owner-id",
                    hostelId: 2,
                    hostelName: "Vidarbha PG",
                    status: 'confirmed',
                    price: 12000,
                    moveInDate: "2026-02-10",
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
        <div className="p-4 sm:p-8 md:p-12 bg-muted/[0.03] min-h-[calc(100vh-60px)]">
            <header className="mb-8 sm:mb-12">
                <div className="space-y-1">
                    <h1 className="text-3xl sm:text-4xl font-headline font-black text-primary tracking-tight">Student Dashboard</h1>
                    <p className="text-muted-foreground text-sm font-medium">Tracking your transition to a new city.</p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 sm:gap-10">
                 <Card className="xl:col-span-2 flex flex-col shadow-2xl border-primary/5 rounded-3xl overflow-hidden bg-card border-t-4 border-t-primary">
                    <CardHeader className="p-6 sm:p-8 border-b bg-muted/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <Home className="h-6 w-6"/> Relocation Tracker
                            </CardTitle>
                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest mt-1">
                                {booking ? `Target: ${booking.hostelName}` : "Search for hostels to begin"}
                            </CardDescription>
                        </div>
                        {booking && <Badge variant="outline" className="animate-pulse bg-green-50 text-green-700 border-green-200 text-[10px] font-black uppercase">{booking.status}</Badge>}
                    </CardHeader>
                    <CardContent className="flex-grow p-6 sm:p-8">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Syncing relocation data...</p>
                            </div>
                        ) : booking ? (
                            <div className="space-y-8">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-primary/[0.03] border border-primary/10 rounded-2xl gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-background rounded-xl shadow-sm border border-primary/5">
                                            {getStatusUI(booking.status).icon}
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Residency Status</p>
                                            <span className="font-black text-xl text-primary">{getStatusUI(booking.status).badge}</span>
                                        </div>
                                    </div>
                                    <div className="sm:text-right">
                                        <p className="text-[9px] font-black text-muted-foreground uppercase mb-1">Stay Length</p>
                                        <Badge variant="secondary" className="px-3 py-1 font-black">{booking.duration}</Badge>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
                                    <div className="space-y-8">
                                        <div className="space-y-2">
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                                                <MapPin className="h-3 w-3" /> Property Details
                                            </p>
                                            <p className="text-2xl font-black text-primary leading-tight">
                                                {booking.hostelName}
                                            </p>
                                            <p className="text-xs font-medium text-muted-foreground">Premium Single Occupancy • Nagpur</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                                                <CalendarDays className="h-3 w-3" /> Confirmed Move-in
                                            </p>
                                            <p className="text-2xl font-black text-primary">{booking.moveInDate}</p>
                                            <p className="text-[10px] font-bold text-green-600 bg-green-50 w-fit px-2 py-0.5 rounded uppercase">Room Reserved</p>
                                        </div>
                                    </div>
                                    <div className="p-8 bg-muted/20 rounded-3xl border border-primary/5 flex flex-col justify-center text-center">
                                         <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground mb-2">Monthly Subscription</p>
                                         <p className="text-4xl sm:text-5xl font-black text-primary tracking-tighter">₹{booking.price?.toLocaleString()}</p>
                                         <div className="mt-4 space-y-1">
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">Includes: Wi-Fi, Water, Power</p>
                                            <p className="text-[10px] font-medium text-primary italic">No hidden charges</p>
                                         </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-20 sm:py-24 bg-muted/10 rounded-3xl border-2 border-dashed border-primary/10">
                                <Home className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                                <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">No Active Relocation</p>
                                <p className="text-xs text-muted-foreground mt-2 mb-8">Ready to find your perfect student home?</p>
                                <Button asChild variant="outline" className="rounded-xl border-primary/20 px-6 sm:px-10 font-black shadow-sm h-12">
                                    <a href="/hostel-search">Explore Verified Hostels</a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                    {booking?.status === 'confirmed' && (
                        <CardFooter className="p-6 sm:p-8 pt-0">
                            <PaymentDialog title={booking.hostelName} amount={booking.price} />
                        </CardFooter>
                    )}
                </Card>

                <div className="space-y-8 sm:space-y-10">
                    <Card className="shadow-xl border-primary/5 rounded-3xl overflow-hidden bg-card border-l-4 border-l-orange-400">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <Utensils className="h-4 w-4" /> Active Mess Plan
                            </CardTitle>
                            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-none font-black text-[8px] h-4">VEG</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-12 w-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shadow-inner shrink-0">
                                    <Utensils className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-primary">Nagpur Tiffins</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Standard Veg Thali</p>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <MenuDialog />
                                <MessDetailsDialog />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl border-primary/5 rounded-3xl overflow-hidden bg-card border-l-4 border-l-primary">
                        <CardHeader className="p-6 border-b bg-muted/5">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <Sparkles className="h-4 w-4" /> Smart Matcher
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <p className="text-xs text-muted-foreground font-medium mb-6 leading-relaxed">Our AI found 3 compatible roommates at your area sharing your study habits.</p>
                            <Button variant="outline" className="w-full font-black shadow-sm h-10 border-primary/20 group" asChild>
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
