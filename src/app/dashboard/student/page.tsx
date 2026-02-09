"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Home, Utensils, Users, Sparkles, BarChart2, CreditCard, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { Booking } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

function PaymentDialog({ title, amount }: { title: string, amount: number }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full"><CreditCard className="mr-2 h-4 w-4"/>Pay ₹{amount}</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>Scan the QR code to secure your spot.</DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-4">
                    <Image src={placeholderImages.qrCode.src} width={250} height={250} alt="QR" />
                </div>
                <p className="text-center text-xs text-muted-foreground italic">Waiting for confirmation...</p>
            </DialogContent>
        </Dialog>
    )
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    const bookingQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "bookings"), where("studentUid", "==", user.uid));
    }, [db, user]);

    const { data: latestBookings, loading } = useCollection<Booking>(bookingQuery);
    
    const booking = React.useMemo(() => {
        if (!latestBookings || latestBookings.length === 0) return null;
        return [...latestBookings].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))[0];
    }, [latestBookings]);

    const getStatusUI = (status: string) => {
        switch (status) {
            case 'confirmed': return { icon: <CheckCircle2 className="h-5 w-5 text-green-500" />, badge: "Confirmed", variant: "default" as const };
            case 'rejected': return { icon: <XCircle className="h-5 w-5 text-destructive" />, badge: "Rejected", variant: "destructive" as const };
            default: return { icon: <Clock className="h-5 w-5 text-yellow-500" />, badge: "Pending", variant: "secondary" as const };
        }
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-headline font-bold text-primary tracking-tight">Student Dashboard</h1>
                <p className="text-muted-foreground mt-1 text-sm">Real-time relocation tracking.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <Card className="flex flex-col border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Home className="text-primary"/> Relocation Status</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" /></div> : booking ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        {getStatusUI(booking.status).icon}
                                        <span className="font-semibold text-sm">{getStatusUI(booking.status).badge}</span>
                                    </div>
                                    <Badge variant={getStatusUI(booking.status).variant} className="text-[10px]">LIVE</Badge>
                                </div>
                                <div className="text-xs space-y-1">
                                    <p><b>Property:</b> {booking.hostelName}</p>
                                    <p><b>Move-in:</b> {booking.moveInDate || 'TBD'}</p>
                                </div>
                                <Separator/>
                                <div>
                                     <p className="text-[10px] uppercase font-bold text-muted-foreground">Monthly Price</p>
                                     <p className="text-2xl font-bold">₹{booking.price?.toLocaleString()}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8 border-2 border-dashed rounded-lg">
                                <p className="text-xs mb-4">No active relocation found.</p>
                                <Button asChild variant="outline" size="sm"><a href="/hostel-search">Search Hostels</a></Button>
                            </div>
                        )}
                    </CardContent>
                    {booking?.status === 'confirmed' && (
                        <CardFooter><PaymentDialog title="Pay Hostel Fee" amount={booking.price} /></CardFooter>
                    )}
                </Card>

                <Card className="flex flex-col">
                    <CardHeader><CardTitle className="flex items-center gap-2"><Utensils className="text-primary" /> Mess Plan</CardTitle></CardHeader>
                    <CardContent><p className="text-sm text-muted-foreground">Plan status: active at Nagpur Tiffins.</p></CardContent>
                    <CardFooter><Button variant="secondary" className="w-full">View Menu</Button></CardFooter>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="text-primary" /> AI Matches</CardTitle></CardHeader>
                    <CardContent><p className="text-sm text-muted-foreground">Dynamic roommate suggestions based on your lifestyle.</p></CardContent>
                    <CardFooter><Button variant="outline" className="w-full">Match Roommates</Button></CardFooter>
                </Card>
            </div>
        </div>
    );
}
