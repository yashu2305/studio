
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
    Building,
    MapPin,
    QrCode,
    AlertCircle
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

const demoMenu = {
    Monday: { Lunch: "Rajma Chawal, Salad", Dinner: "Paneer Butter Masala, Roti" },
    Tuesday: { Lunch: "Kadhi Pakoda, Rice", Dinner: "Aloo Gobi, Roti" },
    Wednesday: { Lunch: "Chole Bhature", Dinner: "Mix Veg, Roti" },
    Thursday: { Lunch: "Veg Pulao, Raita", Dinner: "Dal Makhani, Roti" },
    Friday: { Lunch: "Sambhar, Rice, Papad", Dinner: "Bhindi Masala, Roti" },
    Saturday: { Lunch: "Aloo Paratha, Curd", Dinner: "Veg Biryani, Raita" },
    Sunday: { Lunch: "Special Thali", Dinner: "Pasta, Garlic Bread" },
}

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
                                <Image 
                                    src={qrUrl} 
                                    fill 
                                    alt="Payment QR" 
                                    className="object-contain bg-white"
                                />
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
        <div className="p-8 border-2 border-primary/5 rounded-[2rem] bg-muted/5 space-y-8 relative overflow-hidden group hover:border-primary/10 transition-all">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 relative z-10">
                <div className="flex gap-6 items-center">
                    <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-muted">
                        {hostelLoading ? (
                            <div className="flex items-center justify-center h-full"><Loader2 className="h-4 w-4 animate-spin opacity-20" /></div>
                        ) : (
                            <Image src={imageUrl} alt={booking.hostelName || "Hostel"} fill className="object-cover" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-3xl font-black text-primary font-headline tracking-tighter group-hover:text-foreground transition-colors">{booking.hostelName}</h3>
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
                    {isAccepted ? 'Request Accepted' : 'Pending Review'}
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
                                Great news! The host has verified your student profile. Proceed to billing to finalize your move-in and lock your spot.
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
                                The host is currently reviewing your application and lifestyle preferences. You will be notified via email once they respond.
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

function MenuDialog({ messName }: { messName: string }) {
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
                        <Utensils className="h-6 w-6 text-primary"/> {messName} Menu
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

function MessDetailsDialog({ booking }: { booking: Booking }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex-1 font-black shadow-sm h-10 border-primary/10">
                    <Info className="mr-2 h-4 w-4" /> Subscription Info
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl shadow-2xl mx-4 border-none">
                <DialogHeader className="pb-4">
                    <DialogTitle className="font-headline text-2xl font-black text-primary">Mess Subscription</DialogTitle>
                    <DialogDescription>Overview of your active meal plan at {booking.messName}.</DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5">
                            <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Request Date</p>
                            <p className="font-bold text-primary">{new Date(booking.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5">
                            <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Status</p>
                            <p className={`font-bold uppercase text-xs ${booking.status === 'confirmed' ? 'text-green-600' : 'text-orange-500'}`}>
                                {booking.status}
                            </p>
                        </div>
                    </div>

                    <div className="p-5 bg-primary/[0.03] border border-primary/10 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-primary">Monthly Fee</p>
                                <p className="text-sm font-bold text-foreground">₹{booking.price.toLocaleString()}</p>
                            </div>
                        </div>
                        {booking.status === 'confirmed' && <Badge className="bg-green-600 font-black text-[8px] h-5 px-2">ACTIVE PLAN</Badge>}
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button className="w-full h-11 font-black">Close Portal</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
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
        // More robust filter: Check for type 'hostel' OR the presence of hostelId
        return (allBookings || []).filter(b => b.type === 'hostel' || (b.hostelId && !b.type))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [allBookings]);

    const messSubscriptions = React.useMemo(() => {
        return (allBookings || []).filter(b => b.type === 'mess')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [allBookings]);

    return (
        <div className="p-4 sm:p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-8 sm:mb-12">
                <div className="space-y-1">
                    <h1 className="text-3xl sm:text-4xl font-headline font-black text-primary tracking-tight leading-none">Nest Tracker</h1>
                    <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">Active Relocation Journey</p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 sm:gap-10">
                 <Card className="xl:col-span-2 flex flex-col shadow-2xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-t-4 border-t-primary animate-in fade-in duration-700">
                    <CardHeader className="p-6 sm:p-10 border-b bg-muted/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary uppercase">
                                <Home className="h-6 w-6"/> Residency Status
                            </CardTitle>
                            <CardDescription className="text-xs font-bold uppercase tracking-widest mt-1">Live Relocation Requests</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow p-6 sm:p-10 space-y-8">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing relocation history...</p>
                            </div>
                        ) : hostelBookings.length > 0 ? (
                            <div className="space-y-10">
                                {hostelBookings.map((booking) => (
                                    <BookingTracker key={booking.id} booking={booking} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-24 space-y-6">
                                <div className="h-24 w-24 bg-muted/10 rounded-[2rem] flex items-center justify-center mx-auto border-2 border-dashed border-primary/10">
                                    <Building className="h-10 w-10 text-muted-foreground/20" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-xl font-black text-primary tracking-tight">No active relocation requests</p>
                                    <p className="text-sm text-muted-foreground max-w-xs mx-auto font-medium leading-relaxed">Start searching for premium hostels and PGs in Nagpur to begin your journey.</p>
                                </div>
                                <Button asChild className="rounded-xl font-black h-12 px-8 shadow-xl mt-4">
                                    <Link href="/hostel-search">Find Your New Nest</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="space-y-8 sm:space-y-10">
                    <Card className="shadow-xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-l-4 border-l-orange-400">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary uppercase tracking-tight">
                                <Utensils className="h-4 w-4" /> Active Mess Plan
                            </CardTitle>
                            <Badge className="bg-orange-100 text-orange-700 border-none font-black text-[8px] h-4">MANAGEMENT</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            {isLoading ? (
                                <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-orange-400" /></div>
                            ) : messSubscriptions.length > 0 ? (
                                <div className="space-y-8">
                                    {messSubscriptions.map(sub => (
                                        <div key={sub.id} className="space-y-6 animate-in fade-in duration-500">
                                            <div className="flex items-center gap-4">
                                                <div className="h-16 w-16 rounded-[1.25rem] bg-orange-50 flex items-center justify-center text-orange-600 shadow-inner shrink-0 border border-orange-100">
                                                    <Utensils className="h-8 w-8" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-lg font-black text-primary tracking-tight truncate">{sub.messName}</p>
                                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                                                        {sub.status === 'confirmed' ? 'Active Subscription' : 'Pending Approval'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-3">
                                                {sub.status === 'confirmed' && <MenuDialog messName={sub.messName!} />}
                                                <MessDetailsDialog booking={sub} />
                                            </div>
                                            <Separator />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 space-y-4">
                                    <Utensils className="h-10 w-10 text-muted-foreground/20 mx-auto" />
                                    <p className="text-xs font-bold text-muted-foreground">No active mess plans found.</p>
                                    <Button asChild variant="outline" className="w-full h-10 rounded-xl border-orange-100 text-orange-700 hover:bg-orange-50 font-black">
                                        <Link href="/messes">Browse Messes</Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-l-4 border-l-primary">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary uppercase tracking-tight">
                                <Sparkles className="h-4 w-4" /> Smart Matcher
                            </CardTitle>
                            <Badge variant="outline" className="text-[8px] font-black h-4 px-1.5 uppercase border-primary/20 bg-primary/5">AI LIVE</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <p className="text-xs font-medium text-muted-foreground mb-8 leading-relaxed">Our matching engine has analyzed community members to find your perfect roommates.</p>
                            <Button variant="outline" className="w-full font-black shadow-sm h-12 border-primary/20 group rounded-xl bg-background hover:bg-muted/5 text-[10px] uppercase tracking-widest" asChild>
                                <Link href="/roommate-finder">
                                    View Matches <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform text-primary" />
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
