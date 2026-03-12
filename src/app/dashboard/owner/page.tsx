
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
    BarChart2, 
    MessageSquare, 
    DollarSign, 
    FileText, 
    CheckCircle, 
    XCircle, 
    Loader2, 
    CalendarDays,
    Clock,
    Users,
    TrendingUp,
    Building,
    PlusCircle,
    ChevronRight,
    BedDouble,
    Utensils
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, doc, updateDoc, addDoc } from "firebase/firestore";
import { Booking, Hostel } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

const chartData = [
    { month: "Jan", occupancy: 65 },
    { month: "Feb", occupancy: 72 },
    { month: "Mar", occupancy: 80 },
    { month: "Apr", occupancy: 85 },
    { month: "May", occupancy: 90 },
    { month: "Jun", occupancy: 78 },
];

const chartConfig = {
    occupancy: {
      label: "Occupancy (%)",
      color: "hsl(var(--primary))",
    },
};

function BookingRequestItem({ req, onAction }: { req: Booking, onAction: (id: string, status: 'confirmed' | 'rejected') => void }) {
    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 border rounded-2xl bg-card shadow-sm group gap-4 animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 border-2 border-primary/5">
                    <AvatarFallback className={`font-black text-xs uppercase ${req.type === 'mess' ? 'bg-orange-50 text-orange-600' : 'bg-primary/5 text-primary'}`}>
                        {req.studentName[0]}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <div className="flex items-center gap-2">
                        <p className="font-black text-primary">{req.studentName}</p>
                        <Badge variant="outline" className={`text-[8px] font-black h-4 px-1.5 uppercase ${req.type === 'mess' ? 'border-orange-200 text-orange-700 bg-orange-50' : 'border-blue-200 text-blue-700 bg-blue-50'}`}>
                            {req.type}
                        </Badge>
                    </div>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{req.hostelName || req.messName} • {req.moveInDate}</p>
                    {req.message && <p className="text-[10px] text-muted-foreground italic mt-1 line-clamp-1">"{req.message}"</p>}
                </div>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
                <Button size="sm" className="flex-1 sm:flex-none h-8 rounded-lg bg-green-600 hover:bg-green-700 px-4 font-black" onClick={() => onAction(req.id!, 'confirmed')}>Accept</Button>
                <Button size="sm" variant="outline" className="flex-1 sm:flex-none h-8 rounded-lg border-red-100 text-red-700 hover:bg-red-50 px-4 font-black" onClick={() => onAction(req.id!, 'rejected')}>Deny</Button>
            </div>
        </div>
    );
}

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();

    const hostelsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "hostels"), where("ownerUid", "==", user.uid));
    }, [db, user?.uid]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("ownerId", "==", user.uid));
    }, [db, user?.uid]);

    const { data: hostels, loading: hostelsLoading } = useCollection<Hostel>(hostelsQuery);
    const { data: bookings, loading: bookingsLoading } = useCollection<Booking>(bookingsQuery);

    const pendingRequests = React.useMemo(() => 
        (bookings || []).filter(b => b.status === 'pending')
    , [bookings]);

    const handleAction = (id: string, status: 'confirmed' | 'rejected') => {
        if (!db) return;
        const ref = doc(db, "bookings", id);
        updateDoc(ref, { status })
            .then(() => {
                toast({ 
                    title: status === 'confirmed' ? "Request Approved" : "Request Denied", 
                    description: "Student has been notified automatically." 
                });
            })
            .catch(async () => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({ path: ref.path, operation: 'update', requestResourceData: { status } }));
            });
    };

    return (
        <div className="p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-12 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Owner Control Hub</h1>
                    <p className="text-muted-foreground text-sm font-medium">Real-time portfolio oversight and activity tracking.</p>
                </div>
                <div className="flex gap-4">
                    <Button asChild variant="outline" className="rounded-xl font-black h-12 px-6">
                        <Link href="/dashboard/owner/listings">Manage Inventory</Link>
                    </Button>
                    <Button asChild className="rounded-xl font-black h-12 px-6 shadow-xl active:scale-[0.98] transition-all">
                        <Link href="/become-a-host">
                            <PlusCircle className="mr-2 h-5 w-5" /> Add Listing
                        </Link>
                    </Button>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 space-y-10">
                    {/* Insights Card */}
                    <Card className="shadow-2xl border-primary/5 overflow-hidden rounded-3xl bg-card">
                        <CardHeader className="bg-muted/10 border-b p-6 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <BarChart2 className="h-5 w-5" /> Portfolio Insights
                            </CardTitle>
                            <TrendingUp className="text-green-500 h-5 w-5" />
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                                {[
                                    { label: "Active Residents", val: (bookings || []).filter(b => b.status === 'confirmed' && b.type === 'hostel').length, color: "text-foreground" },
                                    { label: "Mess Users", val: (bookings || []).filter(b => b.status === 'confirmed' && b.type === 'mess').length, color: "text-orange-600" },
                                    { label: "Pending Tasks", val: pendingRequests.length, color: "text-primary" },
                                    { label: "Health", val: "Optimal", color: "text-green-600" }
                                ].map((stat, i) => (
                                    <div key={i} className="p-5 bg-muted/20 rounded-2xl border border-primary/5">
                                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">{stat.label}</p>
                                        <p className={`text-2xl font-black ${stat.color}`}>{stat.val}</p>
                                    </div>
                                ))}
                            </div>
                            <ChartContainer config={chartConfig} className="w-full h-[240px]">
                                <AreaChart accessibilityLayer data={chartData}>
                                    <CartesianGrid vertical={false} opacity={0.05}/>
                                    <XAxis dataKey="month" hide />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                                    <Area dataKey="occupancy" type="natural" fill="hsl(var(--primary))" fillOpacity={0.1} stroke="hsl(var(--primary))" strokeWidth={4} />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* Pending Requests Section */}
                    <Card className="shadow-2xl border-primary/5 overflow-hidden rounded-3xl bg-card border-t-4 border-t-primary">
                        <CardHeader className="p-6 border-b bg-muted/5">
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary uppercase">
                                <Clock className="h-5 w-5" /> Action Required
                            </CardTitle>
                            <CardDescription className="text-xs font-bold uppercase tracking-widest mt-1">Pending Approval Queue</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            {bookingsLoading ? (
                                <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" /></div>
                            ) : pendingRequests.length > 0 ? (
                                <div className="space-y-4">
                                    {pendingRequests.map(req => (
                                        <BookingRequestItem key={req.id} req={req} onAction={handleAction} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 bg-muted/5 rounded-3xl border-2 border-dashed border-primary/5">
                                    <CheckCircle className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Inbox Zero! All requests processed.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-10">
                    {/* Wallet Section */}
                    <Card className="bg-primary text-primary-foreground shadow-2xl overflow-hidden relative rounded-3xl">
                        <div className="absolute -top-10 -right-10 opacity-10"><DollarSign className="h-40 w-40" /></div>
                        <CardHeader className="p-8 pb-4">
                            <p className="text-[10px] uppercase font-black tracking-widest opacity-60">Total Earnings</p>
                            <CardTitle className="text-5xl font-headline font-black tracking-tighter mt-2">₹1,56,000</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0">
                            <div className="flex items-center gap-2 text-xs font-bold opacity-80 bg-white/10 w-fit px-3 py-1.5 rounded-full">
                                <Clock className="h-3.5 w-3.5" /> Settlement: 05 Sep
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3 bg-black/10 p-8">
                            <Button className="w-full h-12 bg-white text-primary hover:bg-white/90 font-black">Transfer to Bank</Button>
                        </CardFooter>
                    </Card>
                    
                    <Card className="shadow-xl border-primary/5 rounded-3xl bg-card">
                        <CardHeader className="p-6 border-b bg-muted/5 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <MessageSquare className="h-4 w-4" /> Inquiries
                            </CardTitle>
                            <Badge variant="destructive" className="text-[8px] font-black h-4 px-1.5">LIVE</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="py-10 text-center space-y-3">
                                <Avatar className="h-12 w-12 mx-auto border-2 border-primary/10 mb-4">
                                    <AvatarFallback><MessageSquare className="h-6 w-6 text-muted-foreground/20" /></AvatarFallback>
                                </Avatar>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">No active chat sessions.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
