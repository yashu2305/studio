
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
    UserCheck,
    Users,
    TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, doc, updateDoc, addDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/use-memo-firebase";
import { Inquiry, Booking } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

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
            .then(() => toast({ title: `Booking ${status === 'confirmed' ? 'Accepted' : 'Denied'}` }))
            .catch(async () => {
                const err = new FirestorePermissionError({ path: ref.path, operation: 'update', requestResourceData: { status } });
                errorEmitter.emit('permission-error', err);
            });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full shadow-sm">Review {pending.length} Requests</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden shadow-2xl rounded-3xl">
                <DialogHeader className="p-8 border-b bg-muted/5">
                    <DialogTitle className="flex items-center gap-3 font-headline text-2xl font-black text-primary">
                        <FileText className="h-6 w-6 text-primary" /> Pending Inquiries
                    </DialogTitle>
                    <DialogDescription className="text-xs font-medium">Assess lifestyle compatibility before approval.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-8 bg-muted/[0.02]">
                    <div className="space-y-6">
                        {loading && <div className="flex justify-center py-16"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>}
                        {!loading && pending.length === 0 && (
                            <div className="text-center py-20 bg-background rounded-3xl border-2 border-dashed border-primary/5">
                                <FileText className="mx-auto h-12 w-12 text-muted-foreground/10 mb-4" />
                                <p className="text-sm font-bold text-muted-foreground tracking-tight">Queue is empty</p>
                            </div>
                        )}
                        {pending.map((req) => (
                            <Card key={req.id} className="overflow-hidden border-primary/10 shadow-sm hover:border-primary/30 transition-all">
                                <CardHeader className="bg-muted/20 p-5 flex flex-row items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-10 w-10 border-2 border-background shadow-md">
                                            <AvatarFallback className="bg-primary/10 text-primary font-black text-xs">{req.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-black text-sm text-primary">{req.studentName}</p>
                                            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">{req.hostelName}</p>
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="text-[9px] font-black uppercase bg-white">Action Required</Badge>
                                </CardHeader>
                                <CardContent className="p-5 space-y-4">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-tighter">Move-in Date</p>
                                            <p className="text-sm font-bold">{req.moveInDate || 'TBD'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-tighter">Stay Period</p>
                                            <p className="text-sm font-bold">{req.duration}</p>
                                        </div>
                                    </div>
                                    {req.preferences && (
                                        <div className="p-3 bg-primary/[0.03] rounded-xl border border-primary/5 space-y-2">
                                            <p className="text-[9px] font-black uppercase text-primary tracking-widest mb-1">Lifestyle Profile</p>
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                                                <p><b className="text-muted-foreground">Cleanliness:</b> {req.preferences.cleanliness}</p>
                                                <p><b className="text-muted-foreground">Noise:</b> {req.preferences.noiseLevel}</p>
                                                <p><b className="text-muted-foreground">Study:</b> {req.preferences.studyHabits}</p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter className="p-4 gap-3 bg-muted/10 border-t">
                                    <Button size="sm" variant="outline" className="flex-1 h-10 border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800 font-bold" onClick={() => handleAction(req.id!, 'confirmed')}><CheckCircle className="mr-2 h-4 w-4"/>Accept</Button>
                                    <Button size="sm" variant="outline" className="flex-1 h-10 border-red-200 text-red-700 hover:bg-red-800 hover:text-white font-bold" onClick={() => handleAction(req.id!, 'rejected')}><XCircle className="mr-2 h-4 w-4"/>Deny</Button>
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
                <Button variant="secondary" className="w-full shadow-sm">Manage {confirmed.length} Residents</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden shadow-2xl rounded-3xl">
                <DialogHeader className="p-8 border-b bg-muted/5">
                    <DialogTitle className="flex items-center gap-3 font-headline text-2xl font-black text-primary">
                        <UserCheck className="h-6 w-6 text-primary" /> Active Residents
                    </DialogTitle>
                    <DialogDescription className="text-xs font-medium">Verified roster including stay details and check-in dates.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-8">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center py-16"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>}
                        {!loading && confirmed.length === 0 && (
                            <div className="text-center py-20 bg-background rounded-3xl border-2 border-dashed border-primary/5">
                                <Users className="mx-auto h-12 w-12 text-muted-foreground/10 mb-4" />
                                <p className="text-sm font-bold text-muted-foreground tracking-tight">Roster is empty</p>
                            </div>
                        )}
                        {confirmed.map((resident) => (
                            <Card key={resident.id} className="border-primary/5 hover:border-primary/20 transition-all shadow-sm group">
                                <CardContent className="p-5 flex items-center justify-between">
                                    <div className="flex items-center gap-5">
                                        <Avatar className="h-12 w-12 border-2 border-background shadow-lg">
                                            <AvatarFallback className="bg-primary/5 text-primary font-black text-sm">{resident.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-black text-lg text-primary tracking-tight leading-tight">{resident.studentName}</p>
                                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{resident.hostelName}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-2 text-xs font-black text-foreground bg-muted/30 px-3 py-1.5 rounded-full">
                                            <CalendarDays className="h-3.5 w-3.5 text-primary" />
                                            Move-in: {resident.moveInDate}
                                        </div>
                                        <Badge variant="outline" className="text-[9px] uppercase font-black px-2 tracking-tighter">Period: {resident.duration}</Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-6 border-t bg-muted/5">
                    <DialogClose asChild><Button variant="outline" className="font-bold">Close</Button></DialogClose>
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
        if (!db || !user) return null;
        return query(collection(db, "bookings"), where("ownerUid", "==", String(user.uid)));
    }, [db, user]);

    const inquiriesQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "inquiries"), where("ownerUid", "==", String(user.uid)));
    }, [db, user]);

    const { data: bookings, loading: bookingsLoading } = useCollection<Booking>(bookingsQuery);
    const { data: inquiries, loading: inquiriesLoading } = useCollection<Inquiry>(inquiriesQuery);

    // Auto-seeding logic for Yash Mahadik (Pending) and Priya Sharma (Confirmed)
    React.useEffect(() => {
        if (!bookingsLoading && bookings !== null && !hasAutoSeeded.current && user && db) {
            const yashExists = bookings.some(b => b.studentName === "Yash Mahadik");
            const priyaExists = bookings.some(b => b.studentName === "Priya Sharma");
            
            if (!yashExists || !priyaExists) {
                hasAutoSeeded.current = true;
                
                // Add Yash Mahadik (Pending)
                if (!yashExists) {
                    addDoc(collection(db, "bookings"), {
                        studentUid: "demo-yash-uid",
                        studentName: "Yash Mahadik",
                        ownerUid: String(user.uid),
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
                            interests: "Cricket, Coding", 
                            sleepSchedule: "Night Owl" 
                        },
                        createdAt: new Date().toISOString(),
                    }).catch(() => {});
                }

                // Add Priya Sharma (Confirmed)
                if (!priyaExists) {
                    addDoc(collection(db, "bookings"), {
                        studentUid: "demo-priya-uid",
                        studentName: "Priya Sharma",
                        ownerUid: String(user.uid),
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
                            interests: "Gaming, Reading", 
                            sleepSchedule: "Flexible" 
                        },
                        createdAt: new Date().toISOString(),
                    }).catch(() => {});
                }
            }
        }
    }, [bookings, bookingsLoading, user, db]);

    return (
        <div className="p-8 md:p-12 bg-muted/[0.03] min-h-[calc(100vh-60px)]">
            <header className="mb-12">
                <div className="space-y-1">
                    <h1 className="text-4xl font-headline font-black text-primary tracking-tight">Portfolio Control</h1>
                    <p className="text-muted-foreground text-sm font-medium">Real-time property management and resident oversight.</p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 space-y-10">
                    <Card className="shadow-2xl border-primary/5 overflow-hidden">
                        <CardHeader className="bg-muted/10 border-b p-6 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                <BarChart2 className="h-5 w-5" /> Portfolio Insights
                            </CardTitle>
                            <TrendingUp className="text-green-500 h-5 w-5" />
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                                {[
                                    { label: "Residents", val: bookings?.filter(b => b.status === 'confirmed').length || 0, color: "text-foreground" },
                                    { label: "New Requests", val: bookings?.filter(b => b.status === 'pending').length || 0, color: "text-primary" },
                                    { label: "Est. Revenue", val: "₹1.5L", color: "text-foreground" },
                                    { label: "Efficiency", val: "88%", color: "text-green-600" }
                                ].map((stat, i) => (
                                    <div key={i} className="p-5 bg-muted/20 rounded-2xl border border-primary/5 hover:bg-muted/30 transition-colors">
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
                                    <Area dataKey="occupancy" type="natural" fill="var(--color-occupancy)" fillOpacity={0.1} stroke="var(--color-occupancy)" strokeWidth={4} />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <Card className="shadow-lg border-primary/5 border-t-4 border-t-primary rounded-3xl overflow-hidden">
                            <CardHeader className="p-6 pb-2">
                                <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                    <FileText className="h-5 w-5" /> Booking Requests
                                </CardTitle>
                                <CardDescription className="text-xs font-medium">New applications for residency.</CardDescription>
                            </CardHeader>
                            <CardFooter className="p-6"><BookingRequestsDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>

                        <Card className="shadow-lg border-primary/5 border-t-4 border-t-primary rounded-3xl overflow-hidden">
                            <CardHeader className="p-6 pb-2">
                                <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary">
                                    <UserCheck className="h-5 w-5" /> Tenant Management
                                </CardTitle>
                                <CardDescription className="text-xs font-medium">Confirmed resident data and durations.</CardDescription>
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
                                <Clock className="h-3.5 w-3.5" /> Next Payout: 05 Sep
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3 bg-black/10 p-8">
                            <Button className="w-full h-12 bg-white text-primary hover:bg-white/90 font-black shadow-lg">Request Transfer</Button>
                            <Button variant="ghost" className="w-full text-[10px] uppercase font-black tracking-widest text-white/60 hover:text-white hover:bg-white/5 h-10">Statements</Button>
                        </CardFooter>
                    </Card>
                    
                    <Card className="shadow-xl border-primary/5 rounded-3xl">
                        <CardHeader className="p-6 border-b bg-muted/5 flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary">
                                <MessageSquare className="h-4 w-4" /> Student Messages
                            </CardTitle>
                            {inquiries && inquiries.length > 0 && <Badge variant="destructive" className="animate-pulse text-[8px] font-black h-4 px-1.5">LIVE</Badge>}
                        </CardHeader>
                        <CardContent className="p-0">
                            {inquiriesLoading && <div className="flex justify-center py-16 opacity-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                            {!inquiriesLoading && (!inquiries || inquiries.length === 0) && (
                                <div className="p-16 text-center">
                                    <MessageSquare className="h-10 w-10 text-muted-foreground/10 mx-auto mb-3" />
                                    <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">No active messages</p>
                                </div>
                            )}
                            <div className="divide-y divide-primary/5 max-h-[400px] overflow-y-auto scrollbar-hide">
                                {inquiries?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((msg, i) => (
                                    <div key={i} className="p-5 hover:bg-primary/[0.02] transition-colors">
                                        <div className="flex gap-4">
                                            <Avatar className="h-9 w-9 shrink-0 shadow-sm border"><AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black">{msg.senderName[0]}</AvatarFallback></Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className="font-black text-xs truncate text-primary tracking-tight">{msg.senderName}</p>
                                                    <p className="text-[8px] font-black text-muted-foreground uppercase">{new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                                </div>
                                                <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed bg-muted/30 p-3 rounded-2xl mt-2 border border-primary/5 italic">"{msg.message}"</p>
                                                <div className="flex gap-3 mt-4">
                                                    <Button size="sm" variant="ghost" className="h-8 text-[10px] font-black uppercase flex-1 hover:bg-primary/5 text-primary tracking-widest">Reply</Button>
                                                    <Button size="sm" variant="ghost" className="h-8 text-[10px] font-black uppercase flex-1 text-muted-foreground tracking-widest">Archive</Button>
                                                </div>
                                            </div>
                                        </div>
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
