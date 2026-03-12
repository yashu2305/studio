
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
    BedDouble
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

function PropertyManagementDialog({ hostel, bookings }: { hostel: Hostel, bookings: Booking[] }) {
    const db = useFirestore();
    const { toast } = useToast();
    
    const propertyBookings = React.useMemo(() => 
        bookings.filter(b => String(b.hostelId) === String(hostel.id))
    , [bookings, hostel.id]);

    const pending = propertyBookings.filter(b => b.status === 'pending');
    const confirmed = propertyBookings.filter(b => b.status === 'confirmed');
    
    const capacity = hostel.totalCapacity || 10;
    const occupied = confirmed.length;
    const occupancyRate = Math.round((occupied / capacity) * 100);

    const handleAction = (id: string, status: 'confirmed' | 'rejected') => {
        if (!db) return;
        const ref = doc(db, "bookings", id);
        updateDoc(ref, { status })
            .then(() => toast({ title: `Request ${status === 'confirmed' ? 'Accepted' : 'Denied'}` }))
            .catch(async () => {
                const err = new FirestorePermissionError({ path: ref.path, operation: 'update', requestResourceData: { status } });
                errorEmitter.emit('permission-error', err);
            });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <button className="text-left group w-full outline-none">
                    <p className="font-black text-lg text-primary group-hover:underline leading-none">{hostel.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[9px] h-4 font-black bg-green-50 text-green-700 border-green-200">ACTIVE</Badge>
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{hostel.area}, Nagpur</span>
                    </div>
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden shadow-2xl rounded-3xl border-none">
                <DialogHeader className="p-8 border-b bg-primary text-primary-foreground relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 opacity-10"><Building className="h-40 w-40" /></div>
                    <div className="relative z-10">
                        <DialogTitle className="font-headline text-3xl font-black tracking-tight">{hostel.name}</DialogTitle>
                        <DialogDescription className="text-primary-foreground/80 font-medium text-base mt-1">Property Management Portal</DialogDescription>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex flex-col">
                    <div className="p-8 bg-muted/10 border-b">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-4">
                                <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-muted-foreground">
                                    <span>Beds Occupied</span>
                                    <span>{occupied} / {capacity}</span>
                                </div>
                                <Progress value={occupancyRate} className="h-3 bg-muted" />
                                <p className="text-[10px] font-bold text-primary italic">Currently at {occupancyRate}% total capacity.</p>
                            </div>
                            <div className="flex flex-col justify-center items-center p-4 bg-white rounded-2xl border border-primary/5 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Available Beds</p>
                                <p className="text-3xl font-black text-primary">{capacity - occupied}</p>
                            </div>
                        </div>
                    </div>

                    <Tabs defaultValue="requests" className="flex-1 flex flex-col overflow-hidden">
                        <TabsList className="mx-8 mt-6 bg-muted/20 p-1 rounded-xl h-12">
                            <TabsTrigger value="requests" className="flex-1 font-black text-[10px] uppercase rounded-lg">Pending Requests ({pending.length})</TabsTrigger>
                            <TabsTrigger value="residents" className="flex-1 font-black text-[10px] uppercase rounded-lg">Active Residents ({confirmed.length})</TabsTrigger>
                        </TabsList>

                        <TabsContent value="requests" className="flex-1 p-8 overflow-y-auto">
                            <div className="space-y-4">
                                {pending.length === 0 ? (
                                    <div className="text-center py-16 bg-muted/5 rounded-3xl border-2 border-dashed border-primary/5">
                                        <p className="text-sm font-bold text-muted-foreground">No pending requests for this property.</p>
                                    </div>
                                ) : (
                                    pending.map(req => (
                                        <div key={req.id} className="flex items-center justify-between p-5 border rounded-2xl bg-card shadow-sm group">
                                            <div className="flex items-center gap-4">
                                                <Avatar className="h-10 w-10 border-2 border-primary/5">
                                                    <AvatarFallback className="bg-primary/5 text-primary font-black text-xs uppercase">{req.studentName[0]}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-black text-primary">{req.studentName}</p>
                                                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{req.moveInDate} • {req.duration}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button size="sm" className="h-8 rounded-lg bg-green-600 hover:bg-green-700 px-4 font-black" onClick={() => handleAction(req.id!, 'confirmed')}>Accept</Button>
                                                <Button size="sm" variant="outline" className="h-8 rounded-lg border-red-100 text-red-700 hover:bg-red-50 px-4 font-black" onClick={() => handleAction(req.id!, 'rejected')}>Deny</Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="residents" className="flex-1 p-8 overflow-y-auto">
                            <div className="space-y-4">
                                {confirmed.length === 0 ? (
                                    <div className="text-center py-16 bg-muted/5 rounded-3xl border-2 border-dashed border-primary/5">
                                        <p className="text-sm font-bold text-muted-foreground">No residents currently checked in.</p>
                                    </div>
                                ) : (
                                    confirmed.map(res => (
                                        <div key={res.id} className="flex items-center justify-between p-5 border rounded-2xl bg-primary/[0.02] border-primary/10 shadow-sm">
                                            <div className="flex items-center gap-4">
                                                <Avatar className="h-10 w-10 border-2 border-background">
                                                    <AvatarFallback className="bg-primary text-primary-foreground font-black text-xs uppercase">{res.studentName[0]}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-black text-primary">{res.studentName}</p>
                                                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Verified Resident • Since {res.moveInDate}</p>
                                                </div>
                                            </div>
                                            <Badge className="bg-green-100 text-green-800 border-none font-black text-[8px] h-5 px-2">RUNNING</Badge>
                                        </div>
                                    ))
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                <DialogFooter className="p-6 border-t bg-muted/5">
                    <DialogClose asChild><Button variant="outline" className="font-black h-11 rounded-xl">Back to Overview</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const hasAutoSeeded = React.useRef(false);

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

    React.useEffect(() => {
        if (!bookingsLoading && bookings !== null && !hasAutoSeeded.current && user?.uid && db) {
            const yashExists = bookings.some(b => b.studentName === "Yash Mahadik");
            const priyaExists = bookings.some(b => b.studentName === "Priya Sharma");
            
            if (!yashExists || !priyaExists) {
                hasAutoSeeded.current = true;
                
                // Add Yash Mahadik (Pending)
                if (!yashExists) {
                    addDoc(collection(db, "bookings"), {
                        studentId: `demo-yash-${user.uid}`, 
                        studentName: "Yash Mahadik",
                        ownerId: user.uid,
                        hostelId: "local-2", // Use string for Firestore
                        hostelName: "Vidarbha PG",
                        status: 'pending',
                        price: 12000,
                        moveInDate: "2024-09-15",
                        duration: "1 Year",
                        createdAt: new Date().toISOString(),
                    }).catch(() => {});
                }

                // Add Priya Sharma (Confirmed)
                if (!priyaExists) {
                    addDoc(collection(db, "bookings"), {
                        studentId: `demo-priya-${user.uid}`,
                        studentName: "Priya Sharma",
                        ownerId: user.uid,
                        hostelId: "local-1", 
                        hostelName: "Shanti Niketan",
                        status: 'confirmed',
                        price: 8500,
                        moveInDate: "2024-08-01",
                        duration: "1 Year",
                        createdAt: new Date().toISOString(),
                    }).catch(() => {});
                }
            }
        }
    }, [bookings, bookingsLoading, user?.uid, db]);

    return (
        <div className="p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-12 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Owner Control Hub</h1>
                    <p className="text-muted-foreground text-sm font-medium">Real-time property oversight and resident tracking.</p>
                </div>
                <Button asChild className="rounded-xl font-black h-12 px-6 shadow-xl active:scale-[0.98] transition-all">
                    <Link href="/become-a-host">
                        <PlusCircle className="mr-2 h-5 w-5" /> Add New Listing
                    </Link>
                </Button>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 space-y-10">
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
                                    { label: "Active Residents", val: bookings?.filter(b => b.status === 'confirmed').length || 0, color: "text-foreground" },
                                    { label: "New Requests", val: bookings?.filter(b => b.status === 'pending').length || 0, color: "text-primary" },
                                    { label: "Properties", val: hostels?.length || 0, color: "text-foreground" },
                                    { label: "Portfolio Status", val: "Optimal", color: "text-green-600" }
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

                    <Card className="shadow-2xl border-primary/5 overflow-hidden rounded-3xl bg-card">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <Building className="h-5 w-5" /> My Listings
                            </CardTitle>
                            <Link href="/dashboard/owner/listings" className="text-[10px] font-black uppercase text-primary hover:underline">Manage All</Link>
                        </CardHeader>
                        <CardContent className="p-0">
                            {hostelsLoading ? (
                                <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>
                            ) : hostels && hostels.length > 0 ? (
                                <div className="divide-y border-t">
                                    {hostels.map((hostel) => (
                                        <div key={hostel.id} className="p-6 flex items-center justify-between hover:bg-muted/5 transition-colors group">
                                            <div className="flex-1">
                                                <PropertyManagementDialog hostel={hostel} bookings={bookings || []} />
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="hidden md:flex flex-col items-end">
                                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Occupancy</p>
                                                    <p className="font-black text-foreground">
                                                        {bookings?.filter(b => String(b.hostelId) === String(hostel.id) && b.status === 'confirmed').length || 0} / {hostel.totalCapacity || 10}
                                                    </p>
                                                </div>
                                                <div className="hidden md:flex flex-col items-end">
                                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Revenue</p>
                                                    <p className="font-black text-primary">₹{hostel.price.toLocaleString()}/mo</p>
                                                </div>
                                                <ChevronRight className="h-5 w-5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-24 px-8">
                                    <div className="bg-muted/10 h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                        <PlusCircle className="h-8 w-8 text-muted-foreground/30" />
                                    </div>
                                    <p className="text-lg font-black text-primary">You haven't listed a property yet</p>
                                    <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">Start hosting students and grow your revenue with Nest Easy.</p>
                                    <Button asChild className="mt-8 rounded-xl font-black px-8">
                                        <Link href="/become-a-host">Create Your First Listing</Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-10">
                    <Card className="bg-primary text-primary-foreground shadow-2xl overflow-hidden relative rounded-3xl">
                        <div className="absolute -top-10 -right-10 opacity-10"><DollarSign className="h-40 w-40" /></div>
                        <CardHeader className="p-8 pb-4">
                            <p className="text-[10px] uppercase font-black tracking-widest opacity-60">Revenue Wallet</p>
                            <CardTitle className="text-5xl font-headline font-black tracking-tighter mt-2">₹1,56,000</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0">
                            <div className="flex items-center gap-2 text-xs font-bold opacity-80 bg-white/10 w-fit px-3 py-1.5 rounded-full">
                                <Clock className="h-3.5 w-3.5" /> Next Settlement: 05 Sep
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3 bg-black/10 p-8">
                            <Button className="w-full h-12 bg-white text-primary hover:bg-white/90 font-black">Transfer to Bank</Button>
                            <Button variant="ghost" className="w-full text-[10px] uppercase font-black tracking-widest text-white/60">Download Statements</Button>
                        </CardFooter>
                    </Card>
                    
                    <Card className="shadow-xl border-primary/5 rounded-3xl bg-card">
                        <CardHeader className="p-6 border-b bg-muted/5 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <MessageSquare className="h-4 w-4" /> Message Desk
                            </CardTitle>
                            <Badge variant="destructive" className="animate-pulse text-[8px] font-black h-4 px-1.5">LIVE</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="py-10 text-center space-y-3">
                                <Avatar className="h-12 w-12 mx-auto border-2 border-primary/10 mb-4">
                                    <AvatarFallback><MessageSquare className="h-6 w-6 text-muted-foreground/20" /></AvatarFallback>
                                </Avatar>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Inquiries from students will appear here.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
