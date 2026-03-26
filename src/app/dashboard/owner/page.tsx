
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
    CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/firebase";
import Link from "next/link";

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const [earnings, setEarnings] = React.useState({ total: 0, pending: 0, count: 0 });

    React.useEffect(() => {
        // In a real app, this would fetch from MongoDB OwnerEarnings
        setEarnings({ total: 54000, pending: 12000, count: 18 });
    }, [user]);

    return (
        <div className="p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-12 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Owner Control Hub</h1>
                    <p className="text-muted-foreground text-sm font-medium">Real-time portfolio oversight and financial activity.</p>
                </div>
                <div className="flex gap-4">
                    <Button asChild className="rounded-xl font-black h-12 px-6 shadow-xl">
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
                        <Card className="rounded-3xl border-primary/5 shadow-xl bg-card">
                            <CardHeader className="p-6">
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Total Earnings</p>
                                <CardTitle className="text-3xl font-black text-primary mt-1">₹{earnings.total.toLocaleString()}</CardTitle>
                            </CardHeader>
                        </Card>
                        <Card className="rounded-3xl border-primary/5 shadow-xl bg-card">
                            <CardHeader className="p-6">
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Pending Payout</p>
                                <CardTitle className="text-3xl font-black text-orange-600 mt-1">₹{earnings.pending.toLocaleString()}</CardTitle>
                            </CardHeader>
                        </Card>
                        <Card className="rounded-3xl border-primary/5 shadow-xl bg-card">
                            <CardHeader className="p-6">
                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Completed Bookings</p>
                                <CardTitle className="text-3xl font-black text-foreground mt-1">{earnings.count}</CardTitle>
                            </CardHeader>
                        </Card>
                    </div>

                    <Card className="shadow-2xl border-primary/5 overflow-hidden rounded-3xl bg-card">
                        <CardHeader className="bg-muted/10 border-b p-6 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <BarChart2 className="h-5 w-5" /> Performance Analytics
                            </CardTitle>
                            <TrendingUp className="text-green-500 h-5 w-5" />
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="py-20 text-center space-y-4">
                                <TrendingUp className="h-12 w-12 text-primary opacity-20 mx-auto" />
                                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Analytics syncing with marketplace data...</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-10">
                    <Card className="bg-primary text-primary-foreground shadow-2xl relative rounded-3xl overflow-hidden">
                        <div className="absolute -top-10 -right-10 opacity-10"><DollarSign className="h-40 w-40" /></div>
                        <CardHeader className="p-8">
                            <p className="text-[10px] uppercase font-black tracking-widest opacity-60">Owner Balance</p>
                            <CardTitle className="text-5xl font-headline font-black tracking-tighter mt-2">₹{earnings.pending.toLocaleString()}</CardTitle>
                        </CardHeader>
                        <CardFooter className="p-8 pt-0">
                            <Button className="w-full h-12 bg-white text-primary hover:bg-white/90 font-black">Request Payout</Button>
                        </CardFooter>
                    </Card>
                    
                    <Card className="shadow-xl border-primary/5 rounded-3xl bg-card">
                        <CardHeader className="p-6 border-b bg-muted/5 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <MessageSquare className="h-4 w-4" /> Recent Activity
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="space-y-4">
                                {[1, 2].map((i) => (
                                    <div key={i} className="flex items-center gap-3 text-xs">
                                        <div className="h-2 w-2 rounded-full bg-green-500" />
                                        <p className="font-medium text-muted-foreground">New booking payment received from student.</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
