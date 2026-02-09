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
    Trash2, 
    Sparkles,
    TrendingUp,
    Download,
    Star,
    BadgeCheck,
    Lightbulb,
    Settings,
    Pencil,
    Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, doc, updateDoc, deleteDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/use-memo-firebase";
import { Inquiry, Booking } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// --- Mock Data for Restored UI ---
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
    { name: "Vidarbha PG", occupancy: "92%", revenue: 92000, issues: 0, status: "Active" },
    { name: "Sadar Scholars Den", occupancy: "85%", revenue: 64000, issues: 2, status: "Active" },
];

// --- Restored Dialog Components ---

function EditListingDialog({ listing }: { listing: any }) {
    const [open, setOpen] = React.useState(false);
    const [name, setName] = React.useState(listing.name);
    const [price, setPrice] = React.useState(listing.revenue);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm"><Pencil className="mr-2 h-4 w-4"/>Edit</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit {listing.name}</DialogTitle>
                    <DialogDescription>Update listing details.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3"/>
                    </div>
                     <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="price" className="text-right">Price</Label>
                        <Input id="price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="col-span-3"/>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={() => setOpen(false)}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function ViewListingDialog({ listingName }: { listingName: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" size="sm"><Eye className="mr-2 h-4 w-4"/>Details</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader><DialogTitle>{listingName} Performance</DialogTitle></DialogHeader>
                 <div className="text-sm space-y-2">
                    <p><strong>Occupancy:</strong> 92%</p>
                    <p><strong>Revenue:</strong> Stable</p>
                    <p><strong>Status:</strong> Healthy</p>
                 </div>
            </DialogContent>
        </Dialog>
    )
}

function TransferDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button className="w-full">Request Payout</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Fund Transfer</DialogTitle>
                    <DialogDescription>Available balance: ₹1,56,000</DialogDescription>
                </DialogHeader>
                <Input type="number" placeholder="Amount" className="mt-4"/>
                <DialogFooter className="mt-4">
                    <DialogClose asChild><Button>Confirm</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function StatementsDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button variant="secondary" className="w-full"><Download className="mr-2 h-4 w-4"/> Statements</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader><DialogTitle>Past Statements</DialogTitle></DialogHeader>
                <div className="space-y-2 pt-4">
                    {["August 2024", "July 2024"].map(m => (
                        <div key={m} className="flex justify-between items-center p-2 border rounded">
                            <span className="text-sm font-medium">{m}</span>
                            <Button size="sm" variant="ghost"><Download className="h-4 w-4"/></Button>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

// --- Real-time Firestore Components ---

function InquiryReplyDialog({ inquiry }: { inquiry: Inquiry }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" className="flex-1 h-8">Reply</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reply to {inquiry.senderName}</DialogTitle>
                    <DialogDescription>Original: "{inquiry.message}"</DialogDescription>
                </DialogHeader>
                <Textarea placeholder="Type your message..." className="mt-4" />
                <DialogFooter className="mt-4">
                    <DialogClose asChild><Button>Send</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function BookingRequestsDialog() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "bookings"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const { data: bookings, loading } = useCollection<Booking>(bookingsQuery);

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
            <DialogTrigger asChild><Button variant="secondary" className="w-full">Manage Requests</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2"><FileText className="text-primary"/> Booking Requests</DialogTitle>
                    <DialogDescription>Review student profiles and lifestyles.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                        {!loading && bookings?.length === 0 && <p className="text-center text-muted-foreground py-8">No requests yet.</p>}
                        {bookings?.map((req) => (
                            <Card key={req.id} className="overflow-hidden border-primary/10">
                                <CardHeader className="bg-muted/30 p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8"><AvatarFallback>{req.studentName[0]}</AvatarFallback></Avatar>
                                            <div>
                                                <p className="font-semibold text-sm">{req.studentName}</p>
                                                <p className="text-xs text-muted-foreground">{req.hostelName}</p>
                                            </div>
                                        </div>
                                        <Badge variant={req.status === 'pending' ? 'secondary' : req.status === 'confirmed' ? 'default' : 'destructive'}>
                                            {req.status}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3">
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="flex items-center gap-1 font-medium"><Calendar className="h-3 w-3"/> {req.moveInDate || 'TBD'}</div>
                                        <div className="flex items-center gap-1 font-medium"><Clock className="h-3 w-3"/> {req.duration}</div>
                                    </div>
                                    {req.preferences && (
                                        <div className="text-[11px] bg-muted/50 p-2 rounded-md grid grid-cols-2 gap-1">
                                            <p><span className="text-muted-foreground">Clean:</span> {req.preferences.cleanliness}</p>
                                            <p><span className="text-muted-foreground">Noise:</span> {req.preferences.noiseLevel}</p>
                                            <p><span className="text-muted-foreground">Study:</span> {req.preferences.studyHabits}</p>
                                            <p><span className="text-muted-foreground">Sleep:</span> {req.preferences.sleepSchedule}</p>
                                        </div>
                                    )}
                                </CardContent>
                                {req.status === 'pending' && (
                                    <CardFooter className="p-2 gap-2 bg-muted/10">
                                        <Button size="sm" variant="outline" className="flex-1 bg-green-50 text-green-700 hover:bg-green-100" onClick={() => handleStatusUpdate(req.id!, 'confirmed')}>Accept</Button>
                                        <Button size="sm" variant="outline" className="flex-1 bg-red-50 text-red-700 hover:bg-red-100" onClick={() => handleStatusUpdate(req.id!, 'rejected')}>Deny</Button>
                                    </CardFooter>
                                )}
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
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

    const inquiriesQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "inquiries"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "bookings"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const { data: inquiries, loading: inquiriesLoading } = useCollection<Inquiry>(inquiriesQuery);
    const { data: bookings } = useCollection<Booking>(bookingsQuery);

    const handleCreateTestBooking = () => {
        if (!user || !db) return;
        setIsGenerating(true);
        const testBooking: Partial<Booking> = {
            studentUid: "test-uid",
            studentName: "Priya Sharma",
            ownerUid: user.uid,
            hostelId: 1,
            hostelName: "Vidarbha PG",
            status: 'pending',
            price: 12000,
            moveInDate: "2024-09-01",
            duration: "1 Year",
            preferences: {
                cleanliness: "Very important",
                noiseLevel: "Quiet",
                studyHabits: "Regular study schedule",
                interests: "Music, Coding",
                sleepSchedule: "Early bird"
            },
            createdAt: serverTimestamp(),
        };
        addDoc(collection(db, "bookings"), testBooking)
            .then(() => toast({ title: "Live Simulation Sent" }))
            .finally(() => setIsGenerating(false));
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-headline font-bold text-primary tracking-tight">Owner Dashboard</h1>
                    <p className="text-muted-foreground text-sm mt-1">Real-time management & analytics hub.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleCreateTestBooking} disabled={isGenerating}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 text-primary" />}
                    Simulate Booking
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left & Middle Column: Core Ops & Analytics */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Occupancy Area Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><BarChart2 className="text-primary"/> Performance Insights</CardTitle>
                            <CardDescription>Overall occupancy trend across all properties.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={chartConfig} className="w-full h-[250px]">
                                <AreaChart accessibilityLayer data={chartData} margin={{ left: 12, right: 12, top: 10 }}>
                                    <CartesianGrid vertical={false} />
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
                                        fillOpacity={0.4}
                                        stroke="var(--color-occupancy)"
                                    />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* Property Management Table */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="flex items-center gap-2 font-headline"><BedDouble className="text-primary"/> My Listings</CardTitle>
                                <CardDescription>Status and estimated monthly revenue.</CardDescription>
                            </div>
                            <Button size="sm"><PlusCircle className="mr-2 h-4 w-4"/>New</Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {listings.map(listing => (
                                <div key={listing.name} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-muted/30 transition-colors">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <p className="font-semibold text-sm">{listing.name}</p>
                                            <Badge variant={listing.status === 'Active' ? 'default' : 'secondary'} className={listing.status === 'Active' ? 'bg-green-100 text-green-800' : ''}>{listing.status}</Badge>
                                        </div>
                                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
                                            <span>Occupancy: <span className="font-medium text-foreground">{listing.occupancy}</span></span>
                                            <span>Est. Rev: <span className="font-medium text-foreground">₹{listing.revenue.toLocaleString()}/mo</span></span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-center">
                                        <EditListingDialog listing={listing} />
                                        <ViewListingDialog listingName={listing.name} />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Real-time Booking Control */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2 text-lg"><FileText className="text-primary"/> Booking Requests</CardTitle>
                                    {bookings?.some(b => b.status === 'pending') && <Badge variant="destructive" className="animate-pulse">NEW</Badge>}
                                </div>
                                <CardDescription>Approve or deny incoming student requests.</CardDescription>
                            </CardHeader>
                            <CardFooter><BookingRequestsDialog /></CardFooter>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg"><Users className="text-primary"/> Tenant Management</CardTitle>
                                <CardDescription>View current residents and send reminders.</CardDescription>
                            </CardHeader>
                            <CardFooter><Button variant="secondary" className="w-full">Manage Tenants</Button></CardFooter>
                        </Card>
                    </div>
                </div>

                {/* Right Column: Financials & Real-time Inquiries */}
                <div className="space-y-8">
                    {/* Payments Card */}
                    <Card className="border-primary/10">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline text-lg"><DollarSign className="text-primary"/> Payments & Payouts</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="p-4 bg-primary/5 rounded-lg text-center border">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Current Balance</p>
                                <p className="text-3xl font-bold font-headline text-primary mt-1">₹1,56,000</p>
                           </div>
                           <div className="text-xs space-y-2">
                                <div className="flex justify-between"><span className="text-muted-foreground">Next Payout:</span><span className="font-semibold">05 Sep 2024</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Last Month:</span><span className="font-semibold">₹2,80,000</span></div>
                           </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-2">
                            <TransferDialog />
                            <StatementsDialog />
                        </CardFooter>
                    </Card>
                    
                    {/* Real-time Inquiries List */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline text-lg"><MessageSquare className="text-primary"/> Student Inquiries</CardTitle>
                             <CardDescription>Instant messages from search.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {inquiriesLoading && <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
                            {inquiries?.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No new messages.</p>}
                            {inquiries?.map((inquiry, i) => (
                                <div key={i} className="flex gap-3 border-b pb-3 last:border-0 hover:bg-muted/10 transition-colors rounded p-1">
                                    <Avatar className="h-8 w-8"><AvatarFallback>{inquiry.senderName[0]}</AvatarFallback></Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center">
                                            <p className="font-semibold text-xs truncate">{inquiry.senderName}</p>
                                            <span className="text-[10px] text-muted-foreground">Live</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 italic">"{inquiry.message}"</p>
                                        <div className="mt-2"><InquiryReplyDialog inquiry={inquiry} /></div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter>
                            <Button variant="ghost" size="sm" className="w-full text-xs">View History</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
