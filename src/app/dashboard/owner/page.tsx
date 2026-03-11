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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, doc, updateDoc, addDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/use-memo-firebase";
import { Booking } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import placeholderImages from "@/app/lib/placeholder-images.json";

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

function BookingRequestsDialog({ bookings, loading }: { bookings: Booking[] | null, loading: boolean }) {
    const db = useFirestore();
    const { toast } = useToast();
    
    const pending = React.useMemo(() => 
        bookings?.filter(b => b.status === 'pending') || []
    , [bookings]);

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
                <Button variant="secondary" className="w-full shadow-md font-black">
                    <FileText className="mr-2 h-4 w-4" />
                    Review Requests ({pending.length})
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden shadow-2xl rounded-3xl">
                <DialogHeader className="p-8 border-b bg-muted/10">
                    <DialogTitle className="flex items-center gap-3 font-headline text-2xl font-black text-primary">
                        <FileText className="h-6 w-6 text-primary" /> Pending Requests
                    </DialogTitle>
                    <DialogDescription className="text-sm font-medium">Verify incoming residency applications for your properties.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-8">
                    <div className="space-y-6">
                        {loading && <div className="flex justify-center py-16"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>}
                        {!loading && pending.length === 0 && (
                            <div className="text-center py-20 bg-muted/5 rounded-3xl border-2 border-dashed border-primary/10">
                                <p className="text-sm font-bold text-muted-foreground">All caught up! No pending requests.</p>
                            </div>
                        )}
                        {pending.map((req) => (
                            <Card key={req.id} className="overflow-hidden border-primary/10 shadow-lg bg-card">
                                <CardHeader className="bg-primary/5 p-5 flex flex-row items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                                            <AvatarFallback className="bg-primary text-primary-foreground font-black">{req.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-black text-lg text-primary leading-none">{req.studentName}</p>
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground mt-1">{req.hostelName}</p>
                                        </div>
                                    </div>
                                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 font-black text-[10px]">IN REVIEW</Badge>
                                </CardHeader>
                                <CardContent className="p-6 space-y-4 text-sm font-medium">
                                    <div className="grid grid-cols-2 gap-6 border-b border-dashed pb-4">
                                        <div>
                                            <p className="text-[9px] font-black uppercase text-muted-foreground tracking-tighter">Requested Move-in</p>
                                            <p className="font-bold text-primary">{req.moveInDate}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black uppercase text-muted-foreground tracking-tighter">Stay Length</p>
                                            <p className="font-bold text-primary">{req.duration}</p>
                                        </div>
                                    </div>
                                    {req.preferences && (
                                        <div className="space-y-2">
                                            <p className="text-[9px] font-black uppercase text-primary tracking-widest">Student Lifestyle Profile</p>
                                            <div className="flex flex-wrap gap-2">
                                                <Badge variant="outline" className="text-[9px] border-primary/10">Clean: {req.preferences.cleanliness}</Badge>
                                                <Badge variant="outline" className="text-[9px] border-primary/10">Noise: {req.preferences.noiseLevel}</Badge>
                                                <Badge variant="outline" className="text-[9px] border-primary/10">Study: {req.preferences.studyHabits}</Badge>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter className="p-4 gap-3 bg-muted/5 border-t">
                                    <Button size="sm" className="flex-1 h-10 bg-green-600 hover:bg-green-700 font-black" onClick={() => handleAction(req.id!, 'confirmed')}><CheckCircle className="mr-2 h-4 w-4"/>Accept</Button>
                                    <Button size="sm" variant="outline" className="flex-1 h-10 border-red-200 text-red-700 hover:bg-red-50 font-black" onClick={() => handleAction(req.id!, 'rejected')}><XCircle className="mr-2 h-4 w-4"/>Reject</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}

function ResidentRosterDialog({ bookings, loading }: { bookings: Booking[] | null, loading: boolean }) {
    const confirmed = React.useMemo(() => 
        bookings?.filter(b => b.status === 'confirmed') || []
    , [bookings]);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full shadow-md font-black">
                    <Users className="mr-2 h-4 w-4" />
                    Resident Roster ({confirmed.length})
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden shadow-2xl rounded-3xl">
                <DialogHeader className="p-8 border-b bg-muted/10">
                    <DialogTitle className="flex items-center gap-3 font-headline text-2xl font-black text-primary">
                        <Users className="h-6 w-6 text-primary" /> Active Residents
                    </DialogTitle>
                    <DialogDescription className="text-sm font-medium">Verified residents currently staying at your properties.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-8">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center py-16"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>}
                        {!loading && confirmed.length === 0 && (
                            <div className="text-center py-20 bg-muted/5 rounded-3xl border-2 border-dashed border-primary/10">
                                <p className="text-sm font-bold text-muted-foreground">Your roster is currently empty.</p>
                            </div>
                        )}
                        {confirmed.map((resident) => (
                            <Card key={resident.id} className="border-primary/10 shadow-sm hover:shadow-md transition-shadow bg-card">
                                <CardContent className="p-6 flex items-center justify-between">
                                    <div className="flex items-center gap-5">
                                        <Avatar className="h-14 w-14 border-2 border-primary/10 shadow-inner">
                                            <AvatarFallback className="bg-primary/5 text-primary font-black text-lg">{resident.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="space-y-1">
                                            <p className="font-black text-xl text-primary tracking-tight">{resident.studentName}</p>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-black">{resident.hostelName}</Badge>
                                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Duration: {resident.duration}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-2 text-xs font-black text-foreground bg-muted/50 px-4 py-2 rounded-2xl">
                                            <CalendarDays className="h-4 w-4 text-primary" />
                                            <span>Move-in: <b>{resident.moveInDate}</b></span>
                                        </div>
                                        <Badge variant="outline" className="text-[9px] uppercase font-black px-3 py-1 border-primary/20 text-primary">VERIFIED RESIDENT</Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-6 border-t bg-muted/5">
                    <DialogClose asChild><Button variant="outline" className="font-black">Close Portal</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const hasAutoSeeded = React.useRef(false);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("ownerUid", "==", user.uid));
    }, [db, user?.uid]);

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
                        studentUid: `demo-yash-${user.uid}`, 
                        studentName: "Yash Mahadik",
                        ownerUid: user.uid,
                        hostelId: 2,
                        hostelName: "Vidarbha PG",
                        status: 'pending',
                        price: 12000,
                        moveInDate: "2024-09-15",
                        duration: "1 Year",
                        preferences: { 
                            cleanliness: "Very important", 
                            noiseLevel: "Moderate", 
                            studyHabits: "Regular", 
                            interests: "Tech, Reading", 
                            sleepSchedule: "Night Owl" 
                        },
                        createdAt: new Date().toISOString(),
                    }).catch(() => {});
                }

                // Add Priya Sharma (Confirmed)
                if (!priyaExists) {
                    addDoc(collection(db, "bookings"), {
                        studentUid: `demo-priya-${user.uid}`,
                        studentName: "Priya Sharma",
                        ownerUid: user.uid,
                        hostelId: 1,
                        hostelName: "Shanti Niketan",
                        status: 'confirmed',
                        price: 8500,
                        moveInDate: "2024-08-01",
                        duration: "1 Year",
                        preferences: { 
                            cleanliness: "Somewhat important", 
                            noiseLevel: "Quiet", 
                            studyHabits: "Groups", 
                            interests: "Art, Travel", 
                            sleepSchedule: "Early Bird" 
                        },
                        createdAt: new Date().toISOString(),
                    }).catch(() => {});
                }
            }
        }
    }, [bookings, bookingsLoading, user?.uid, db]);

    return (
        <div className="p-8 md:p-12 bg-muted/[0.03] min-h-[calc(100vh-60px)]">
            <header className="mb-12">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Owner Control Hub</h1>
                    <p className="text-muted-foreground text-sm font-medium">Real-time property oversight and resident tracking.</p>
                </div>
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
                                    { label: "Monthly Income", val: "₹1.5L", color: "text-foreground" },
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <Card className="shadow-lg border-primary/5 border-t-4 border-t-primary rounded-3xl overflow-hidden bg-card">
                            <CardHeader className="p-6 pb-2">
                                <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                    <FileText className="h-5 w-5" /> Booking Requests
                                </CardTitle>
                                <CardDescription className="text-xs font-medium italic">Pending student applications for review.</CardDescription>
                            </CardHeader>
                            <CardFooter className="p-6"><BookingRequestsDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>

                        <Card className="shadow-lg border-primary/5 border-t-4 border-t-primary rounded-3xl overflow-hidden bg-card">
                            <CardHeader className="p-6 pb-2">
                                <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                    <Users className="h-5 w-5" /> Resident Roster
                                </CardTitle>
                                <CardDescription className="text-xs font-medium italic">Confirmed tenants currently staying at your properties.</CardDescription>
                            </CardHeader>
                            <CardFooter className="p-6"><ResidentRosterDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>
                    </div>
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
                        <CardContent className="p-6 text-center">
                            <div className="py-10 space-y-3">
                                <Avatar className="h-12 w-12 mx-auto border-2 border-primary/10 mb-4">
                                    <AvatarImage src={placeholderImages.avatar.src} />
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