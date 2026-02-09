"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
    BedDouble, 
    BarChart2, 
    MessageSquare, 
    DollarSign, 
    PlusCircle, 
    Clock, 
    Users, 
    FileText, 
    CheckCircle, 
    XCircle, 
    Loader2, 
    Calendar, 
    Sparkles,
    TrendingUp,
    Download,
    Star,
    BadgeCheck,
    Lightbulb,
    Settings,
    Pencil,
    Eye,
    ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, doc, updateDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/use-memo-firebase";
import { Inquiry, Booking } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// --- Mock Data for Charts ---
const chartData = [
    { month: "January", occupancy: 65 },
    { month: "February", occupancy: 72 },
    { month: "March", occupancy: 80 },
    { month: "April", occupancy: 85 },
    { month: "May", occupancy: 90 },
    { month: "June", occupancy: 78 },
];

const chartConfig = {
    occupancy: {
      label: "Occupancy (%)",
      color: "hsl(var(--primary))",
    },
};

const listings = [
    { name: "Vidarbha PG", occupancy: "92%", revenue: 92000, status: "Active" },
    { name: "Sadar Scholars Den", occupancy: "85%", revenue: 64000, status: "Active" },
];

// --- Restored Dialog Components ---

function TransferDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button className="w-full">Request Transfer</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Fund Transfer</DialogTitle>
                    <DialogDescription>Available balance: ₹1,56,000</DialogDescription>
                </DialogHeader>
                <Input type="number" placeholder="Amount to transfer" className="mt-4"/>
                <DialogFooter className="mt-4">
                    <DialogClose asChild><Button>Confirm Transfer</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function StatementsDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button variant="secondary" className="w-full"><Download className="mr-2 h-4 w-4"/> View Statements</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader><DialogTitle>Earnings Statements</DialogTitle></DialogHeader>
                <div className="space-y-2 pt-4">
                    {["August 2024", "July 2024", "June 2024"].map(m => (
                        <div key={m} className="flex justify-between items-center p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                            <span className="text-sm font-medium">{m}</span>
                            <Button size="sm" variant="ghost"><Download className="h-4 w-4"/></Button>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

// --- Real-time Firestore Management Components ---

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
                    <DialogDescription>Review student lifestyle preferences before approving.</DialogDescription>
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
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">{req.hostelName}</p>
                                            </div>
                                        </div>
                                        <Badge variant="secondary">Pending</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3">
                                    <div className="grid grid-cols-2 gap-4 text-xs">
                                        <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-primary"/> <span className="font-medium">{req.moveInDate || 'Not Set'}</span></div>
                                        <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary"/> <span className="font-medium">{req.duration}</span></div>
                                    </div>
                                    {req.preferences && (
                                        <div className="p-3 bg-muted/50 rounded-lg text-[11px] grid grid-cols-2 gap-y-2 border">
                                            <p><span className="text-muted-foreground mr-1">Clean:</span> <span className="font-semibold">{req.preferences.cleanliness}</span></p>
                                            <p><span className="text-muted-foreground mr-1">Noise:</span> <span className="font-semibold">{req.preferences.noiseLevel}</span></p>
                                            <p><span className="text-muted-foreground mr-1">Study:</span> <span className="font-semibold">{req.preferences.studyHabits}</span></p>
                                            <p><span className="text-muted-foreground mr-1">Sleep:</span> <span className="font-semibold">{req.preferences.sleepSchedule}</span></p>
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter className="p-3 gap-3 bg-muted/10">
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
                <Button variant="secondary" className="w-full">Manage Tenants</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2 font-headline"><Users className="text-primary"/> Active Tenant Roster</DialogTitle>
                    <DialogDescription>View names, move-in dates, and stay durations for confirmed tenants.</DialogDescription>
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
                            <Card key={tenant.id} className="border-l-4 border-l-green-500 overflow-hidden hover:bg-muted/10 transition-colors">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-10 w-10">
                                            <AvatarFallback className="bg-primary/10 text-primary font-bold">{tenant.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="space-y-0.5">
                                            <p className="font-bold text-base leading-none">{tenant.studentName}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1"><BedDouble className="h-3 w-3"/> {tenant.hostelName}</p>
                                        </div>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <div className="text-xs font-semibold flex items-center justify-end gap-1 text-primary"><Calendar className="h-3 w-3"/> {tenant.moveInDate}</div>
                                        <div className="text-[10px] uppercase font-bold text-muted-foreground flex items-center justify-end gap-1"><Clock className="h-2.5 w-2.5"/> {tenant.duration}</div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-4 border-t bg-muted/20">
                    <DialogClose asChild><Button variant="outline">Close Roster</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// --- Main Dashboard Page ---

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isGenerating, setIsGenerating] = React.useState(false);

    // Fetch real-time data - Including demo-owner-id for the prototype/demo visibility
    const inquiriesQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "inquiries"), 
            where("ownerUid", "in", [user.uid, "demo-owner-id"])
        );
    }, [db, user]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "bookings"), 
            where("ownerUid", "in", [user.uid, "demo-owner-id"])
        );
    }, [db, user]);

    const { data: inquiries, loading: inquiriesLoading } = useCollection<Inquiry>(inquiriesQuery);
    const { data: bookings, loading: bookingsLoading } = useCollection<Booking>(bookingsQuery);

    // Simulation Tool
    const handleCreateTestActivity = () => {
        if (!user || !db) return;
        setIsGenerating(true);
        
        const testBooking: Partial<Booking> = {
            studentUid: "sim-student-" + Math.random().toString(36).substr(2, 5),
            studentName: "Priya Sharma (Simulated)",
            ownerUid: user.uid,
            hostelId: 1,
            hostelName: "Vidarbha PG",
            status: 'pending',
            price: 8500,
            moveInDate: "2024-09-15",
            duration: "6 Months",
            preferences: {
                cleanliness: "Very important",
                noiseLevel: "Quiet",
                studyHabits: "Regular study schedule",
                interests: "Music, Coding",
                sleepSchedule: "Early bird"
            },
            createdAt: serverTimestamp(),
        };

        const testInquiry: Partial<Inquiry> = {
            senderUid: "sim-student-msg",
            senderName: "Rohan Patel (Simulated)",
            ownerUid: user.uid,
            hostelId: 2,
            hostelName: "Sadar Scholars Den",
            message: "Is there any special student discount for full year payment?",
            createdAt: serverTimestamp(),
        };

        // Create both items
        Promise.all([
            addDoc(collection(db, "bookings"), testBooking),
            addDoc(collection(db, "inquiries"), testInquiry)
        ]).then(() => {
            toast({ title: "Live Simulation Triggered", description: "Incoming booking and message generated!" });
        }).finally(() => setIsGenerating(false));
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary tracking-tight">Owner Hub</h1>
                    <p className="text-muted-foreground text-sm mt-1">Real-time property and tenant management.</p>
                </div>
                <Button variant="outline" className="group border-primary/20 hover:bg-primary/5" onClick={handleCreateTestActivity} disabled={isGenerating}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 text-primary group-hover:animate-pulse" />}
                    Simulate Student Booking
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Insights & Listings Column */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Performance Analytics */}
                    <Card className="border-primary/5 shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><BarChart2 className="text-primary h-5 w-5"/> Performance Insights</CardTitle>
                            <CardDescription>Overall occupancy trends across your portfolio.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={chartConfig} className="w-full h-[250px]">
                                <AreaChart accessibilityLayer data={chartData} margin={{ left: 12, right: 12, top: 10 }}>
                                    <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.1}/>
                                    <XAxis
                                        dataKey="month"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        tickFormatter={(value) => value.slice(0, 3)}
                                    />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                                    <Area
                                        dataKey="occupancy"
                                        type="natural"
                                        fill="var(--color-occupancy)"
                                        fillOpacity={0.2}
                                        stroke="var(--color-occupancy)"
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* Listings Quick View */}
                    <Card className="border-primary/5 shadow-sm overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/30 p-4">
                            <div className="space-y-0.5">
                                <CardTitle className="flex items-center gap-2 font-headline text-lg"><BedDouble className="text-primary h-5 w-5"/> My Listings</CardTitle>
                            </div>
                            <Button size="sm" variant="ghost" className="h-8 text-xs font-bold text-primary hover:bg-primary/5"><PlusCircle className="mr-2 h-3.5 w-3.5"/>Add Property</Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y">
                                {listings.map(listing => (
                                    <div key={listing.name} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-muted/20 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary shadow-sm"><BedDouble className="h-5 w-5"/></div>
                                            <div>
                                                <p className="font-bold text-sm">{listing.name}</p>
                                                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                                                    <span>Occ: <span className="text-foreground font-medium">{listing.occupancy}</span></span>
                                                    <span className="text-primary/20">•</span>
                                                    <span>Rev: <span className="text-foreground font-medium">₹{listing.revenue.toLocaleString()}</span></span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 w-full sm:w-auto">
                                            <Button variant="outline" size="sm" className="flex-1 sm:flex-none h-8 text-[11px] font-bold"><Pencil className="mr-2 h-3 w-3"/>Edit</Button>
                                            <Button variant="secondary" size="sm" className="flex-1 sm:flex-none h-8 text-[11px] font-bold"><Eye className="mr-2 h-3 w-3"/>Details</Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Management Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="hover:border-primary/20 transition-all shadow-sm group">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2 text-lg font-headline"><FileText className="text-primary h-5 w-5"/> Booking Requests</CardTitle>
                                    {bookings?.some(b => b.status === 'pending') && (
                                        <Badge variant="destructive" className="animate-pulse shadow-sm shadow-destructive/20">NEW</Badge>
                                    )}
                                </div>
                                <CardDescription>Screen and approve student stay requests.</CardDescription>
                            </CardHeader>
                            <CardFooter><BookingRequestsDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>

                        <Card className="hover:border-primary/20 transition-all shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg font-headline"><Users className="text-primary h-5 w-5"/> Tenant Management</CardTitle>
                                <CardDescription>Track confirmed names, dates, and stay periods.</CardDescription>
                            </CardHeader>
                            <CardFooter><TenantManagementDialog bookings={bookings} loading={bookingsLoading} /></CardFooter>
                        </Card>
                    </div>
                </div>

                {/* Financials & Live Inquiries Column */}
                <div className="space-y-8">
                    {/* Payments Summary */}
                    <Card className="border-primary/10 shadow-md bg-gradient-to-br from-card to-muted/30 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5"><DollarSign className="h-20 w-20" /></div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline text-lg"><DollarSign className="text-primary h-5 w-5"/> Wallet & Earnings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                           <div className="p-6 bg-primary/5 rounded-2xl text-center border-2 border-primary/10 backdrop-blur-sm">
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Available for Payout</p>
                                <p className="text-4xl font-black font-headline text-primary">₹1,56,000</p>
                           </div>
                           <div className="space-y-3 px-1">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground font-medium">Next Auto-Payout:</span>
                                    <span className="font-bold border-b border-dotted border-primary/30">05 Sep 2024</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground font-medium">Last Month Earnings:</span>
                                    <span className="font-bold text-green-600">₹2,80,000</span>
                                </div>
                           </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3">
                            <TransferDialog />
                            <StatementsDialog />
                        </CardFooter>
                    </Card>
                    
                    {/* Live Student Inquiries */}
                    <Card className="border-primary/5 shadow-sm">
                        <CardHeader className="border-b bg-muted/20 p-4">
                            <CardTitle className="flex items-center gap-2 font-headline text-base"><MessageSquare className="text-primary h-4 w-4"/> Student Messages</CardTitle>
                             <CardDescription className="text-[10px]">Real-time inquiries from search pages</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            {inquiriesLoading && <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                            {!inquiriesLoading && inquiries?.length === 0 && (
                                <div className="py-16 text-center px-4">
                                    <div className="h-12 w-12 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <MessageSquare className="h-6 w-6 text-muted-foreground/30" />
                                    </div>
                                    <p className="text-[11px] text-muted-foreground font-medium">No messages yet. They will appear here in real-time.</p>
                                </div>
                            )}
                            <div className="divide-y">
                                {inquiries?.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 5).map((inquiry, i) => (
                                    <div key={i} className="p-4 hover:bg-primary/[0.02] transition-colors group animate-in fade-in slide-in-from-right-2">
                                        <div className="flex gap-3">
                                            <Avatar className="h-8 w-8 shrink-0 border-2 border-background shadow-sm">
                                                <AvatarFallback className="text-[10px] font-black bg-primary/10 text-primary">{inquiry.senderName[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-1">
                                                    <p className="font-bold text-xs truncate group-hover:text-primary transition-colors">{inquiry.senderName}</p>
                                                    <span className="text-[9px] font-black text-green-500 uppercase tracking-tighter flex items-center gap-1"><span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"/> Live</span>
                                                </div>
                                                <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed italic border-l-2 pl-2 border-primary/10">"{inquiry.message}"</p>
                                                <div className="mt-3">
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            <Button size="sm" variant="outline" className="h-7 w-full text-[10px] font-black uppercase tracking-wider group-hover:bg-primary group-hover:text-primary-foreground transition-all">Quick Reply <ChevronRight className="ml-1 h-3 w-3"/></Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle className="font-headline">Reply to {inquiry.senderName}</DialogTitle>
                                                                <DialogDescription className="text-xs">Re: {inquiry.hostelName}</DialogDescription>
                                                            </DialogHeader>
                                                            <div className="bg-muted/30 p-3 rounded-lg text-sm italic text-muted-foreground border mb-4">"{inquiry.message}"</div>
                                                            <Textarea placeholder="Type your response here..." className="min-h-[100px]" />
                                                            <DialogFooter className="mt-4">
                                                                <DialogClose asChild><Button className="w-full">Send Response</Button></DialogClose>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                        <CardFooter className="p-3 border-t bg-muted/10">
                            <Button variant="ghost" size="sm" className="w-full text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-transparent">View Full Message History</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
