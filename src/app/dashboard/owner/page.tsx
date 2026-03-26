
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
    BarChart2, 
    MessageSquare, 
    DollarSign, 
    Clock, 
    Users, 
    TrendingUp, 
    PlusCircle,
    Building,
    CheckCircle,
    ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import Link from "next/link";

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("ownerId", "==", user.uid));
    }, [db, user?.uid]);

    const { data: bookings } = useCollection<any>(bookingsQuery);

    const stats = React.useMemo(() => {
        const list = bookings || [];
        const confirmed = list.filter(b => b.status === 'confirmed');
        const earnings = confirmed.reduce((acc, curr) => acc + (curr.price || 0), 0);
        const ownerShare = earnings * 0.9;
        const pendingPayout = list.filter(b => b.status === 'confirmed').length * 5000; // Mock pending

        return {
            totalEarnings: ownerShare,
            pending: ownerShare * 0.3,
            count: confirmed.length
        };
    }, [bookings]);

    return (
        <div className="p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-12 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Owner Hub</h1>
                    <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">Marketplace Financials & Growth</p>
                </div>
                <div className="flex gap-4">
                    <Button asChild className="rounded-xl font-black h-12 px-6 shadow-xl bg-primary hover:bg-primary/90 text-white">
                        <Link href="/become-a-host">
                            <PlusCircle className="mr-2 h-5 w-5" /> Add Listing
                        </Link>
                    </Button>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 space-y-10">
                    {/* Financial Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="rounded-[2rem] border-primary/5 shadow-xl bg-card overflow-hidden group">
                            <CardHeader className="p-6">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Total Revenue</p>
                                    <Badge variant="outline" className="bg-green-50 text-green-600 border-green-100 text-[8px] font-black uppercase">Marketplace Share: 90%</Badge>
                                </div>
                                <CardTitle className="text-3xl font-black text-primary mt-1">₹{stats.totalEarnings.toLocaleString()}</CardTitle>
                            </CardHeader>
                        </Card>
                        <Card className="rounded-[2rem] border-primary/5 shadow-xl bg-card overflow-hidden">
                            <CardHeader className="p-6">
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Pending Payout</p>
                                <CardTitle className="text-3xl font-black text-orange-600 mt-1">₹{stats.pending.toLocaleString()}</CardTitle>
                            </CardHeader>
                        </Card>
                        <Card className="rounded-[2rem] border-primary/5 shadow-xl bg-card overflow-hidden">
                            <CardHeader className="p-6">
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Confirmed Tenants</p>
                                <CardTitle className="text-3xl font-black text-foreground mt-1">{stats.count}</CardTitle>
                            </CardHeader>
                        </Card>
                    </div>

                    <Card className="shadow-2xl border-primary/5 overflow-hidden rounded-[2.5rem] bg-card">
                        <CardHeader className="bg-muted/10 border-b p-8 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-2xl font-black text-primary">
                                <BarChart2 className="h-6 w-6" /> Growth Insights
                            </CardTitle>
                            <div className="flex items-center gap-2 text-green-600 font-black text-xs uppercase tracking-widest">
                                <TrendingUp className="h-4 w-4" /> +12% Growth
                            </div>
                        </CardHeader>
                        <CardContent className="p-12 text-center space-y-6">
                            <div className="h-24 w-24 bg-primary/5 rounded-[2rem] flex items-center justify-center mx-auto border-2 border-dashed border-primary/10">
                                <TrendingUp className="h-10 w-10 text-primary/30" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xl font-black text-foreground tracking-tight">Marketplace Analytics Syncing</p>
                                <p className="text-sm font-medium text-muted-foreground max-w-sm mx-auto">We're aggregating occupancy data from across the Nagpur network to provide high-fidelity trends.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-10">
                    <Card className="bg-primary text-primary-foreground shadow-2xl relative rounded-[2.5rem] overflow-hidden border-none p-2">
                        <div className="absolute -top-10 -right-10 opacity-10"><DollarSign className="h-40 w-40" /></div>
                        <CardHeader className="p-8">
                            <p className="text-[10px] uppercase font-black tracking-widest opacity-60">Verified Balance</p>
                            <CardTitle className="text-5xl font-headline font-black tracking-tighter mt-2">₹{stats.pending.toLocaleString()}</CardTitle>
                        </CardHeader>
                        <CardFooter className="p-8 pt-0">
                            <Button className="w-full h-14 bg-white text-primary hover:bg-white/90 font-black rounded-2xl text-lg shadow-xl">
                                Request Transfer <ArrowUpRight className="ml-2 h-5 w-5" />
                            </Button>
                        </CardFooter>
                    </Card>
                    
                    <Card className="shadow-xl border-primary/5 rounded-[2.5rem] bg-card overflow-hidden">
                        <CardHeader className="p-8 border-b bg-muted/5 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-lg font-black text-primary">
                                <MessageSquare className="h-5 w-5" /> Financial Logs
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="space-y-6">
                                {bookings && bookings.length > 0 ? bookings.slice(0, 3).map((b: any, i: number) => (
                                    <div key={i} className="flex items-start gap-4">
                                        <div className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${b.status === 'confirmed' ? 'bg-green-500' : 'bg-orange-400'}`} />
                                        <div className="space-y-1">
                                            <p className="text-sm font-bold text-foreground">
                                                {b.status === 'confirmed' ? 'Payment Verified' : 'Order Initiated'}
                                            </p>
                                            <p className="text-xs font-medium text-muted-foreground">Relocation request for {b.hostelName}.</p>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-center text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-30 py-8">No recent activity</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
