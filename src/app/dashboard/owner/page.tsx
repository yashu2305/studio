
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
    BedDouble, 
    BarChart2, 
    MessageSquare, 
    DollarSign, 
    Users, 
    FileText, 
    CheckCircle, 
    XCircle, 
    Loader2, 
    Sparkles,
    CalendarDays,
    Clock,
    UserCheck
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

// --- Dialog Components ---

function BookingRequestsDialog({ bookings, loading }: { bookings: Booking[] | null, loading: boolean }) {
    const db = useFirestore();
    const { toast } = useToast();
    
    const pendingRequests = React.useMemo(() => 
        bookings?.filter(b => b.status === 'pending') || []
    , [bookings]);

    const handleStatusUpdate = (bookingId: string, newStatus: 'confirmed' | 'rejected') => {
        if (!db) return;
        const bookingRef = doc(db, "bookings", bookingId);
        updateDoc(bookingRef, { status: newStatus })
            .then(() => toast({ title: `Booking ${newStatus === 'confirmed' ? 'Accepted' : 'Denied'}` }))
            .catch(async () => {
                const permissionError = new FirestorePermissionError({
                    path: bookingRef.path,
                    operation: 'update',
                    requestResourceData: { status: newStatus }
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full">Review {pendingRequests.length} Requests</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden shadow-2xl">
                <DialogHeader className="p-6 pb-0 border-b bg-muted/10">
                    <DialogTitle className="flex items-center gap-2 font-headline text-xl"><FileText className="text-primary h-5 w-5"/> Residency Inquiries</DialogTitle>
                    <DialogDescription className="pb-4">Approve or deny students based on lifestyle compatibility.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                        {!loading && pendingRequests.length === 0 && (
                            <div className="text-center py-12 border-2 border-dashed rounded-xl">
                                <FileText className="mx-auto h-10 w-10 text-muted-foreground/30 mb-2" />
                                <p className="text-sm text-muted-foreground font-medium">No new requests.</p>
                            </div>
                        )}
                        {pendingRequests.map((req) => (
                            <Card key={req.id} className="overflow-hidden border-primary/10 hover:border-primary/30 transition-colors">
                                <CardHeader className="bg-muted/30 p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9 border-2 border-background shadow-sm"><AvatarFallback className="bg-primary/10 text-primary font-bold">{req.studentName[0]}</AvatarFallback></Avatar>
                                            <div>
                                                <p className="font-bold text-sm leading-tight">{req.studentName}</p>
                                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">{req.hostelName}</p>
                                            </div>
                                        </div>
                                        <Badge variant="secondary" className="text-[9px] uppercase">Pending</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3 text-xs">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col"><span className="text-muted-foreground text-[10px] font-bold uppercase">Move-in Date</span><span className="font-bold">{req.moveInDate || 'TBD'}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground text-[10px] font-bold uppercase">Plan</span><span className="font-bold">{req.duration}</span></div>
                                    </div>
                                    {req.preferences && (
                                        <div className="mt-2 p-2 bg-primary/[0.03] rounded-lg grid grid-cols-2 gap-x-4 gap-y-1">
                                            <p className="text-[10px]"><b className="text-muted-foreground">Clean:</b> {req.preferences.cleanliness}</p>
                                            <p className="text-[10px]"><b className="text-muted-foreground">Noise:</b> {req.preferences.noiseLevel}</p>
                                            <p className="text-[10px]"><b className="text-muted-foreground">Study:</b> {req.preferences.studyHabits}</p>
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter className="p-3 gap-3 bg-muted/5 border-t">
                                    <Button size="sm" variant="outline" className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800" onClick={() => handleStatusUpdate(req.id!, 'confirmed')}><CheckCircle className="mr-2 h-4 w-4"/>Accept</Button>
                                    <Button size="sm" variant="outline" className="flex-1 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800" onClick={() => handleStatusUpdate(req.id!, 'rejected')}><XCircle className="mr-2 h-4 w-4"/>Deny</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}

function TenantManagementDialog({ bookings, loading }: { bookings: Booking[] | null, loading: boolean }) {
    const activeTenants = React.useMemo(() => 
        bookings?.filter(b => b.status === 'confirmed') || []
    , [bookings]);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full">Manage Residents ({activeTenants.length})</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden shadow-2xl">
                <DialogHeader className="p-6 pb-0 border-b bg-muted/10">
                    <DialogTitle className="flex items-center gap-2 font-headline text-xl"><UserCheck className="text-primary h-5 w-5"/> Active Resident Roster</DialogTitle>
                    <DialogDescription className="pb-4">Confirmed students currently residing in your properties.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                        {!loading && activeTenants.length === 0 && (
                            <div className="text-center py-12 border-2 border-dashed rounded-xl">
                                <Users className="mx-auto h-10 w-10 text-muted-foreground/30 mb-2" />
                                <p className="text-sm text-muted-foreground font-medium">No confirmed residents yet.</p>
                            </div>
                        )}
                        {activeTenants.map((tenant) => (
                            <Card key={tenant.id} className="hover:bg-muted/[0.02] transition-colors border-primary/5">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-11 w-11 shadow-sm border-2 border-background">
                                            <AvatarFallback className="bg-primary/10 text-primary font-black text-sm">{tenant.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col gap-0.5">
                                            <p className="font-black text-base text-primary tracking-tight">{tenant.studentName}</p>
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase">{tenant.hostelName}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-1">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                                            <CalendarDays className="h-3.5 w-3.5 text-primary" />
                                            {tenant.moveInDate}
                                        </div>
                                        <Badge variant="outline" className="text-[9px] h-5 uppercase tracking-widest">{tenant.duration}</Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-4 border-t bg-muted/20">
                    <DialogClose asChild><Button variant="outline" className="w-full sm:w-auto">Close Roster</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// --- Main Page ---

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isSimulating, setIsSimulating] = React.useState(false);

    // Queries scoped to owner UID
    const inquiriesQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "inquiries"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "bookings"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const { data: inquiries, loading: inquiriesLoading } = useCollection<Inquiry>(inquiriesQuery);
    const { data: bookings, loading: bookingsLoading } = useCollection<Booking>(bookingsQuery);

    const handleCreateTestActivity = () => {
        if (!user || !db) return;
        setIsSimulating(true);
        
        const testBooking = {
            studentUid: "sim-" + Math.random().toString(36).substr(2, 5),
            studentName: "Priya Sharma (Mock)",
            ownerUid: String(user.uid),
            hostelId: 1,
            hostelName: "Vidarbha PG (Simulated)",
            status: 'pending',
            price: 8500,
            moveInDate: "2024-09-01",
            duration: "1 Year",
            preferences: { 
                cleanliness: "Very important", 
                noiseLevel: "Quiet", 
                studyHabits: "Regular", 
                interests: "Gaming", 
                sleepSchedule: "Early bird" 
            },
            createdAt: new Date().toISOString(),
        };

        addDoc(collection(db, "bookings"), testBooking)
            .then(() => toast({ title: "Simulation Success", description: "New booking request generated!" }))
            .finally(() => setIsSimulating(false));
    };

    return (
        <div className="p-6 md:p-8 bg-muted/5 min-h-[calc(100vh-60px)]">
            <header className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl font-headline font-black text-primary tracking-tight">Owner Command Center</h1>
                    <p className="text-muted-foreground text-sm font-medium">Real-time residency and financial oversight.</p>
                </div>
                <Button variant="outline" className="group shadow-sm hover:border-primary/50" onClick={handleCreateTestActivity} disabled={isSimulating}>
                    {isSimulating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 text-primary group-hover:animate-pulse" />}
                    Simulate Live Booking
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Portfolio Stats */}
                    <Card className="shadow-sm border-primary/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><BarChart2 className="text-primary h-5 w-5"/> Performance Insights</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5">
                                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Occupancy</p>
                                    <p className="text-2xl font-black">88%</p>
                                </div>
                                <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5">
                                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Live Requests</p>
                                    <p className="text-2xl font-black text-primary">{bookings?.filter(b => b.status === 'pending').length || 0}</p>
                                </div>
                                <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5">
                                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Active Wallet</p>
                                    <p className="text-2xl font-black">₹1.5L</p>
                                </div>
                                <div className="p-4 bg-primary/[0.03] rounded-2xl border border-primary/5">
                                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Alerts</p>
                                    <p className="text-2xl font-black text-destructive">0</p>
                                </div>
                            </div>
                            <ChartContainer config={chartConfig} className="w-full h-[220px]">
                                <AreaChart accessibilityLayer data={chartData}>
                                    <CartesianGrid vertical={false} opacity={0.05}/>
                                    <XAxis dataKey="month" hide />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                                    <Area dataKey="occupancy" type="natural" fill="var(--color-occupancy)" fillOpacity={0.15} stroke="var(--color-occupancy)" strokeWidth={3} />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="shadow-sm border-primary/5 hover:border-primary/20 transition-colors">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2 text-lg font-headline"><FileText className="text-primary h-5 w-5"/> Pending Bookings</CardTitle>
                                    {bookings?.some(b => b.status === 'pending') && <Badge variant="destructive" className="animate-pulse text-[9px]">LIVE</Badge>}
                                </div>
                                <CardDescription>New residency requests waiting for approval.</CardDescription>
                            </CardHeader>
                            <CardFooter><BookingRequestsDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>

                        <Card className="shadow-sm border-primary/5 hover:border-primary/20 transition-colors">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg font-headline"><UserCheck className="text-primary h-5 w-5"/> Resident Roster</CardTitle>
                                <CardDescription>View full details of confirmed students.</CardDescription>
                            </CardHeader>
                            <CardFooter><TenantManagementDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Wallet */}
                    <Card className="bg-white border-primary/10 shadow-xl overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-2 opacity-10"><DollarSign className="h-20 w-20" /></div>
                        <CardHeader><CardTitle className="flex items-center gap-2 font-headline text-lg"><DollarSign className="text-primary h-5 w-5"/> Revenue Wallet</CardTitle></CardHeader>
                        <CardContent className="text-center p-8 relative z-10">
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-2">Available Balance</p>
                            <p className="text-5xl font-black font-headline text-primary tracking-tighter">₹1,56,000</p>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3 bg-muted/10 p-6">
                            <Button className="w-full h-11 font-bold shadow-lg">Request Transfer</Button>
                            <Button variant="ghost" className="w-full text-[11px] uppercase tracking-widest font-black h-8"><CalendarDays className="mr-2 h-3 w-3" /> Monthly Statements</Button>
                        </CardFooter>
                    </Card>
                    
                    {/* Inquiries */}
                    <Card className="shadow-lg border-primary/5">
                        <CardHeader className="border-b bg-muted/20 p-4">
                            <CardTitle className="flex items-center gap-2 font-headline text-base"><MessageSquare className="text-primary h-4 w-4"/> Student Inquiries</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {inquiriesLoading && <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                            {!inquiriesLoading && (!inquiries || inquiries.length === 0) && (
                                <div className="p-12 text-center flex flex-col items-center gap-3">
                                    <MessageSquare className="h-8 w-8 text-muted-foreground/20" />
                                    <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-widest">No messages yet.</p>
                                </div>
                            )}
                            <div className="divide-y max-h-[420px] overflow-y-auto scrollbar-hide">
                                {inquiries?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((inquiry, i) => (
                                    <div key={i} className="p-4 hover:bg-primary/[0.02] transition-colors group">
                                        <div className="flex gap-3">
                                            <Avatar className="h-9 w-9 shrink-0 shadow-sm border"><AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">{inquiry.senderName[0]}</AvatarFallback></Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className="font-black text-xs truncate text-primary tracking-tight">{inquiry.senderName}</p>
                                                    <div className="flex items-center gap-1.5">
                                                        <Badge variant="outline" className="text-[8px] h-4 bg-white">NEW</Badge>
                                                        <p className="text-[8px] text-muted-foreground font-bold"><Clock className="h-2 w-2 inline mr-0.5" /> {new Date(inquiry.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                                    </div>
                                                </div>
                                                <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed italic bg-muted/30 p-2 rounded-lg mt-2 border border-primary/5">"{inquiry.message}"</p>
                                                <div className="flex gap-2 mt-3">
                                                    <Button size="sm" variant="ghost" className="h-7 px-3 text-[10px] font-bold uppercase tracking-wider flex-1 hover:bg-primary/10 hover:text-primary transition-colors">Reply</Button>
                                                    <Button size="sm" variant="ghost" className="h-7 px-3 text-[10px] font-bold uppercase tracking-wider flex-1">Archive</Button>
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
