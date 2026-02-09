
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
    BedDouble, 
    BarChart2, 
    MessageSquare, 
    DollarSign, 
    PlusCircle, 
    Users, 
    FileText, 
    CheckCircle, 
    XCircle, 
    Loader2, 
    Sparkles,
    Download,
    Pencil,
    Eye,
    ArrowUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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
    
    const pendingRequests = React.useMemo(() => 
        bookings?.filter(b => b.status === 'pending') || []
    , [bookings]);

    const handleStatusUpdate = (bookingId: string, newStatus: 'confirmed' | 'rejected') => {
        if (!db) return;
        const bookingRef = doc(db, "bookings", bookingId);
        updateDoc(bookingRef, { status: newStatus })
            .then(() => toast({ title: `Booking ${newStatus}` }))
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
                <Button variant="secondary" className="w-full">Manage Requests</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2 font-headline"><FileText className="text-primary"/> Pending Booking Requests</DialogTitle>
                    <DialogDescription>Review student profiles and lifestyle compatibility.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                        {!loading && pendingRequests.length === 0 && (
                            <div className="text-center py-12 border-2 border-dashed rounded-xl">
                                <FileText className="mx-auto h-10 w-10 text-muted-foreground/50 mb-2" />
                                <p className="text-sm text-muted-foreground font-medium">No pending requests at the moment.</p>
                            </div>
                        )}
                        {pendingRequests.map((req) => (
                            <Card key={req.id} className="overflow-hidden border-primary/10">
                                <CardHeader className="bg-muted/30 p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8"><AvatarFallback>{req.studentName[0]}</AvatarFallback></Avatar>
                                            <div>
                                                <p className="font-semibold text-sm">{req.studentName}</p>
                                                <p className="text-[10px] text-muted-foreground uppercase font-bold">{req.hostelName}</p>
                                            </div>
                                        </div>
                                        <Badge variant="secondary">Pending</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-2 text-xs">
                                    <div className="flex justify-between"><span className="text-muted-foreground">Move-in:</span> <span className="font-bold">{req.moveInDate || 'TBD'}</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">Duration:</span> <span className="font-bold">{req.duration}</span></div>
                                    {req.preferences && (
                                        <div className="mt-3 p-2 bg-muted/50 rounded grid grid-cols-2 gap-2 text-[10px]">
                                            <p><b>Cleanliness:</b> {req.preferences.cleanliness}</p>
                                            <p><b>Noise:</b> {req.preferences.noiseLevel}</p>
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter className="p-3 gap-3 bg-muted/10">
                                    <Button size="sm" variant="outline" className="flex-1 bg-green-50 text-green-700 hover:bg-green-100" onClick={() => handleStatusUpdate(req.id!, 'confirmed')}><CheckCircle className="mr-2 h-4 w-4"/>Accept</Button>
                                    <Button size="sm" variant="outline" className="flex-1 bg-red-50 text-red-700 hover:bg-red-100" onClick={() => handleStatusUpdate(req.id!, 'rejected')}><XCircle className="mr-2 h-4 w-4"/>Deny</Button>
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
                <Button variant="secondary" className="w-full">Manage Tenants</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2 font-headline"><Users className="text-primary"/> Active Tenant Roster</DialogTitle>
                    <DialogDescription>Full details of confirmed student residents.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                        {!loading && activeTenants.length === 0 && (
                            <div className="text-center py-12 border-2 border-dashed rounded-xl">
                                <Users className="mx-auto h-10 w-10 text-muted-foreground/50 mb-2" />
                                <p className="text-sm text-muted-foreground font-medium">No confirmed tenants yet.</p>
                            </div>
                        )}
                        {activeTenants.map((tenant) => (
                            <Card key={tenant.id} className="hover:bg-muted/10 transition-colors">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-10 w-10">
                                            <AvatarFallback className="bg-primary/10 text-primary font-bold">{tenant.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-bold text-base">{tenant.studentName}</p>
                                            <p className="text-xs text-muted-foreground">{tenant.hostelName}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs font-semibold text-primary">Move-in: {tenant.moveInDate || 'N/A'}</div>
                                        <div className="text-[10px] uppercase font-bold text-muted-foreground">{tenant.duration || 'Flexible'} Plan</div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-4 border-t bg-muted/20">
                    <DialogClose asChild><Button variant="outline">Close</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isSimulating, setIsSimulating] = React.useState(false);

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
            studentName: "Priya Sharma",
            ownerUid: user.uid,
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
        <div className="p-6 md:p-8">
            <header className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-headline font-bold text-primary tracking-tight">Owner Hub</h1>
                    <p className="text-muted-foreground text-sm">Property and tenant performance overview.</p>
                </div>
                <Button variant="outline" className="group" onClick={handleCreateTestActivity} disabled={isSimulating}>
                    {isSimulating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Simulate Student Booking
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Portfolio Stats */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><BarChart2 className="text-primary h-5 w-5"/> Portfolio Insights</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="p-4 bg-muted/30 rounded-xl">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Occupancy</p>
                                    <p className="text-xl font-black">88%</p>
                                </div>
                                <div className="p-4 bg-muted/30 rounded-xl">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">New Requests</p>
                                    <p className="text-xl font-black text-primary">{bookings?.filter(b => b.status === 'pending').length || 0}</p>
                                </div>
                                <div className="p-4 bg-muted/30 rounded-xl">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Payouts</p>
                                    <p className="text-xl font-black">₹1.2L</p>
                                </div>
                                <div className="p-4 bg-muted/30 rounded-xl">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Alerts</p>
                                    <p className="text-xl font-black text-destructive">0</p>
                                </div>
                            </div>
                            <ChartContainer config={chartConfig} className="w-full h-[200px]">
                                <AreaChart accessibilityLayer data={chartData}>
                                    <CartesianGrid vertical={false} opacity={0.1}/>
                                    <XAxis dataKey="month" hide />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                                    <Area dataKey="occupancy" type="natural" fill="var(--color-occupancy)" fillOpacity={0.2} stroke="var(--color-occupancy)" />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="shadow-sm">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2 text-lg font-headline"><FileText className="text-primary h-5 w-5"/> Bookings</CardTitle>
                                    {bookings?.some(b => b.status === 'pending') && <Badge variant="destructive" className="animate-pulse">NEW</Badge>}
                                </div>
                                <CardDescription>Action new residency requests.</CardDescription>
                            </CardHeader>
                            <CardFooter><BookingRequestsDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>

                        <Card className="shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg font-headline"><Users className="text-primary h-5 w-5"/> Tenants</CardTitle>
                                <CardDescription>Confirmed student roster.</CardDescription>
                            </CardHeader>
                            <CardFooter><TenantManagementDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>
                    </div>
                </div>

                <div className="space-y-8">
                    <Card className="bg-gradient-to-br from-card to-muted/30 border-primary/10">
                        <CardHeader><CardTitle className="flex items-center gap-2 font-headline text-lg"><DollarSign className="text-primary h-5 w-5"/> Wallet</CardTitle></CardHeader>
                        <CardContent className="text-center p-6">
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Available Balance</p>
                            <p className="text-4xl font-black font-headline text-primary">₹1,56,000</p>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3">
                            <Button className="w-full">Request Transfer</Button>
                            <Button variant="secondary" className="w-full">Download Statements</Button>
                        </CardFooter>
                    </Card>
                    
                    <Card>
                        <CardHeader className="border-b bg-muted/20 p-4">
                            <CardTitle className="flex items-center gap-2 font-headline text-base"><MessageSquare className="text-primary h-4 w-4"/> Live Inquiries</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {inquiriesLoading && <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                            {!inquiriesLoading && (!inquiries || inquiries.length === 0) && (
                                <div className="p-10 text-center text-xs text-muted-foreground">No messages yet.</div>
                            )}
                            <div className="divide-y max-h-[400px] overflow-y-auto">
                                {inquiries?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((inquiry, i) => (
                                    <div key={i} className="p-4 hover:bg-primary/[0.02] transition-colors group">
                                        <div className="flex gap-3">
                                            <Avatar className="h-8 w-8 shrink-0"><AvatarFallback>{inquiry.senderName[0]}</AvatarFallback></Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className="font-bold text-xs truncate">{inquiry.senderName}</p>
                                                    <Badge variant="outline" className="text-[8px] h-4">NEW</Badge>
                                                </div>
                                                <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed italic">"{inquiry.message}"</p>
                                                <div className="flex gap-2 mt-3">
                                                    <Button size="sm" variant="ghost" className="h-7 px-2 text-[10px] flex-1">Reply</Button>
                                                    <Button size="sm" variant="ghost" className="h-7 px-2 text-[10px] flex-1">Archive</Button>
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
