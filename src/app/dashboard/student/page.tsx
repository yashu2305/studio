
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { 
    Home, 
    Utensils, 
    Users, 
    FileText,
    Bell,
    MessageCircle,
    BarChart2,
    Sparkles,
    CreditCard,
    CalendarDays,
    Building,
    Loader2,
    Clock,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { Booking } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

const dashboardFeatures = [
    {
        id: 'recommendations',
        title: "AI Suggestions",
        description: "Powered by your profile matching results.",
        icon: Sparkles,
        action: "Explore Suggestions"
    },
    {
        id: 'roommate',
        title: "Roommate Match",
        description: "Connect with students sharing your habits.",
        icon: Users,
        action: "View Profile"
    },
    {
        id: 'analytics',
        title: "Area Safety",
        description: "Insights about your chosen locality.",
        icon: BarChart2,
        action: "Full Report"
    },
];

function PaymentDialog({ title, amount }: { title: string, amount: number }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full"><CreditCard className="mr-2 h-4 w-4"/>Pay ₹{amount}</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>
                    Scan the QR code to complete payment for your booking.
                </DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-4">
                    <Image 
                        src={placeholderImages.qrCode.src} 
                        width={250} 
                        height={250} 
                        alt="Payment QR"
                    />
                </div>
                <p className="text-center text-xs text-muted-foreground italic">Waiting for gateway confirmation...</p>
            </DialogContent>
        </Dialog>
    )
}

function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    const bookingQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "bookings"),
            where("studentUid", "==", user.uid)
        );
    }, [db, user]);

    const { data: latestBookings, loading } = useCollection<Booking>(bookingQuery);
    
    const booking = React.useMemo(() => {
        if (!latestBookings || latestBookings.length === 0) return null;
        // Sort by timestamp if available
        return [...latestBookings].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))[0];
    }, [latestBookings]);

    const getStatusUI = (status: string) => {
        switch (status) {
            case 'confirmed': 
                return { icon: <CheckCircle2 className="h-5 w-5 text-green-500" />, badge: "Confirmed", variant: "default" as const };
            case 'rejected': 
                return { icon: <XCircle className="h-5 w-5 text-destructive" />, badge: "Rejected", variant: "destructive" as const };
            default: 
                return { icon: <Clock className="h-5 w-5 text-yellow-500" />, badge: "Pending Review", variant: "secondary" as const };
        }
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">My Student Home</h1>
                <p className="text-muted-foreground mt-2">Track your relocation status and community updates.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                 {/* Accommodation Status */}
                 <Card className="flex flex-col border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Home className="text-primary h-6 w-6"/> 
                            <span className="font-headline">Relocation Hub</span>
                        </CardTitle>
                        <CardDescription>Real-time status of your accommodation.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        {loading ? (
                            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                        ) : booking ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        {getStatusUI(booking.status).icon}
                                        <span className="font-semibold text-sm">{getStatusUI(booking.status).badge}</span>
                                    </div>
                                    <Badge variant={getStatusUI(booking.status).variant} className="text-[10px]">LIVE</Badge>
                                </div>
                                <div className="space-y-2 text-xs text-muted-foreground">
                                    <p className="flex justify-between"><span>Property:</span> <b className="text-foreground">{booking.hostelName}</b></p>
                                    <p className="flex justify-between"><span>Move-in:</span> <b className="text-foreground">{booking.moveInDate || 'TBD'}</b></p>
                                </div>
                                <Separator/>
                                <div>
                                     <p className="text-[10px] text-muted-foreground uppercase font-bold">Monthly Fee</p>
                                     <p className="text-2xl font-bold font-headline text-primary">₹{booking.price?.toLocaleString() || 0}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8 border-2 border-dashed rounded-lg">
                                <p className="text-xs text-muted-foreground mb-4">No active relocation found.</p>
                                <Button asChild variant="outline" size="sm">
                                    <a href="/hostel-search">Browse Hostels</a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                    {booking?.status === 'confirmed' && (
                        <CardFooter className="flex flex-col gap-2">
                            <PaymentDialog title="Secure Your Spot" amount={booking.price} />
                        </CardFooter>
                    )}
                </Card>

                 {/* My Mess Subscription */}
                 <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Utensils className="text-primary h-6 w-6"/> 
                            <span className="font-headline">Mess Service</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="p-3 bg-muted/30 rounded-lg text-center">
                             <p className="text-xs text-muted-foreground">Plan Status</p>
                             <p className="text-lg font-bold">Nagpur Tiffins - Active</p>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button variant="secondary" className="w-full">View Menu</Button>
                    </CardFooter>
                </Card>

                {dashboardFeatures.map((feature) => (
                    <Card key={feature.id} className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <feature.icon className="text-primary h-6 w-6"/> 
                                <span className="font-headline">{feature.title}</span>
                            </CardTitle>
                            <CardDescription className="text-xs">{feature.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow text-xs text-muted-foreground italic">
                            Dynamic insights derived from your roommate preferences and search history.
                        </CardContent>
                        <CardFooter>
                           <Button variant="outline" className="w-full">{feature.action}</Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export default StudentDashboardPage;
