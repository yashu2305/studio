
"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BedDouble, BarChart2, MessageSquare, DollarSign, PlusCircle, Clock, Download, Users, FileText, BadgeCheck, Pencil, Eye, CheckCircle, XCircle, Loader2, Calendar, ClipboardCheck, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
  } from "@/components/ui/chart"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose,
  } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import * as React from "react";
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where, doc, updateDoc, deleteDoc, addDoc, serverTimestamp } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { Inquiry, Booking } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { ScrollArea } from "@/components/ui/scroll-area";

const chartData = [
    { month: "January", occupancy: 65 },
    { month: "February", occupancy: 72 },
    { month: "March", occupancy: 80 },
    { month: "April", occupancy: 85 },
    { month: "May", occupancy: 90 },
    { month: "June", occupancy: 78 },
  ]

const chartConfig = {
    occupancy: {
      label: "Occupancy (%)",
      color: "hsl(var(--primary))",
    },
}

const listings = [
    { name: "Vidarbha PG", occupancy: "92%", revenue: 92000, issues: 0, status: "Active" },
    { name: "Sadar Scholars Den", occupancy: "85%", revenue: 64000, issues: 2, status: "Active" },
    { name: "Orange City Living", occupancy: "100%", revenue: 120000, issues: 1, status: "Under Review" },
]

const features = [
    { id: "bookings", title: "Booking Requests", icon: FileText, description: "Manage incoming student bookings." },
    { id: "customers", title: "Customer Management", icon: Users, description: "View tenants and send reminders." },
    { id: "reviews", title: "Reviews & Reputation", icon: BadgeCheck, description: "Reply to reviews and track your score." },
    { id: "verification", title: "Trust & Verification", icon: BadgeCheck, description: "Upload documents for verification." },
];

function Star(props: any) {
    return <BadgeCheck {...props} />
}

function InquiryReplyDialog({inquiry}: {inquiry: Inquiry}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" className="flex-1 h-8">Reply</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reply to {inquiry.senderName}</DialogTitle>
                    <DialogDescription>
                        <div className="text-sm text-muted-foreground bg-muted/50 p-2 rounded-md mt-2">{inquiry.message}</div>
                    </DialogDescription>
                </DialogHeader>
                <Textarea placeholder="Type your message here..." className="mt-4"/>
                <DialogFooter>
                    <DialogClose asChild><Button>Send Reply</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function BookingRequestsDialog() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "bookings"),
            where("ownerUid", "==", user.uid)
        );
    }, [db, user]);

    const { data: bookings, loading } = useCollection<Booking>(bookingsQuery);

    const handleStatusUpdate = (bookingId: string, newStatus: 'confirmed' | 'rejected') => {
        if (!db) return;
        const bookingRef = doc(db, "bookings", bookingId);
        updateDoc(bookingRef, { status: newStatus })
            .then(() => {
                toast({ title: `Booking ${newStatus === 'confirmed' ? 'Confirmed' : 'Rejected'}`, description: `The status has been updated successfully.` });
            })
            .catch(async () => {
                const permissionError = new FirestorePermissionError({
                    path: bookingRef.path,
                    operation: 'update',
                    requestResourceData: { status: newStatus }
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    }

    const handleDeleteBooking = (bookingId: string) => {
        if (!db) return;
        const bookingRef = doc(db, "bookings", bookingId);
        deleteDoc(bookingRef)
            .then(() => {
                toast({ title: "Booking Removed", description: "The request has been deleted." });
            })
            .catch(async () => {
                const permissionError = new FirestorePermissionError({
                    path: bookingRef.path,
                    operation: 'delete'
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    }

    return (
        <Dialog>
            <DialogTrigger asChild><Button variant="secondary" className="w-full">Manage</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2"><FileText className="text-primary"/> Booking Requests</DialogTitle>
                    <DialogDescription>Review detailed booking requests including stay info and roommate preferences.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-6">
                        {loading && <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                        
                        {!loading && (!bookings || bookings.length === 0) && (
                            <p className="text-sm text-muted-foreground text-center py-8">No new booking requests at this time.</p>
                        )}

                        {bookings?.map((req) => (
                            <Card key={req.id} className="overflow-hidden border-primary/10">
                                <CardHeader className="bg-muted/30 p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar><AvatarFallback>{req.studentName.charAt(0)}</AvatarFallback></Avatar>
                                            <div>
                                                <p className="font-semibold">{req.studentName}</p>
                                                <p className="text-xs text-muted-foreground">{req.hostelName}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant={req.status === 'pending' ? 'secondary' : req.status === 'confirmed' ? 'default' : 'destructive'} className="capitalize">
                                                {req.status}
                                            </Badge>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteBooking(req.id!)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-xs">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-3.5 w-3.5 text-primary" />
                                            <span><b>Move-in:</b> {req.moveInDate || 'TBD'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-3.5 w-3.5 text-primary" />
                                            <span><b>Duration:</b> {req.duration}</span>
                                        </div>
                                    </div>
                                    
                                    {req.preferences && (
                                        <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                                                <ClipboardCheck className="h-3 w-3" /> Roommate Preferences
                                            </p>
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                                                <p>• Cleanliness: <b>{req.preferences.cleanliness}</b></p>
                                                <p>• Noise: <b>{req.preferences.noiseLevel}</b></p>
                                                <p>• Study: <b>{req.preferences.studyHabits}</b></p>
                                                <p>• Sleep: <b>{req.preferences.sleepSchedule}</b></p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                                {req.status === 'pending' && (
                                    <CardFooter className="bg-muted/10 p-3 flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(req.id!, 'confirmed')} className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800">
                                            <CheckCircle className="mr-2 h-4 w-4"/>Accept
                                        </Button>
                                        <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(req.id!, 'rejected')} className="flex-1 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800">
                                            <XCircle className="mr-2 h-4 w-4"/>Reject
                                        </Button>
                                    </CardFooter>
                                )}
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

export default function OwnerDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [isGenerating, setIsGenerating] = React.useState(false);

    const inquiriesQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "inquiries"), 
            where("ownerUid", "==", user.uid)
        );
    }, [db, user]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "bookings"),
            where("ownerUid", "==", user.uid)
        );
    }, [db, user]);

    const { data: realTimeInquiries, loading: inquiriesLoading } = useCollection<Inquiry>(inquiriesQuery);
    const { data: allBookings, loading: bookingsLoading } = useCollection<Booking>(bookingsQuery);

    const pendingBookings = React.useMemo(() => 
        allBookings?.filter(b => b.status === 'pending') || [], 
    [allBookings]);

    const handleCreateTestBooking = () => {
        if (!user || !db) return;
        setIsGenerating(true);
        const testBooking: Partial<Booking> = {
            studentUid: "tester-student-id",
            studentName: "Sneha (Test Student)",
            ownerUid: user.uid,
            hostelId: 1,
            hostelName: "Vidarbha PG (Test)",
            status: 'pending',
            price: 12000,
            moveInDate: "2024-09-01",
            duration: "1 Year",
            preferences: {
                cleanliness: "Very important",
                noiseLevel: "Quiet",
                studyHabits: "Group study",
                interests: "Reading, Music",
                sleepSchedule: "Early bird"
            },
            createdAt: serverTimestamp(),
        };

        addDoc(collection(db, "bookings"), testBooking)
            .then(() => {
                toast({ title: "Test Request Created", description: "A mock booking has been added to your requests." });
            })
            .finally(() => setIsGenerating(false));
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Owner Dashboard</h1>
                    <p className="text-muted-foreground mt-2">Welcome back! Here's what's happening with your properties.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleCreateTestBooking} disabled={isGenerating}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Generate Test Request
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* My Listings */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="flex items-center gap-2 font-headline"><BedDouble className="text-primary"/> My Listings</CardTitle>
                                <CardDescription>Manage your hostel properties and view their performance.</CardDescription>
                            </div>
                            <Button size="sm"><PlusCircle className="mr-2"/>Add New Listing</Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {listings.map(listing => (
                                <div key={listing.name} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <p className="font-semibold">{listing.name}</p>
                                            <Badge variant={listing.status === 'Active' ? 'default' : 'secondary'} className={listing.status === 'Active' ? 'bg-green-100 text-green-800' : ''}>{listing.status}</Badge>
                                        </div>
                                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                                            <span>Occupancy: <span className="font-medium text-foreground">{listing.occupancy}</span></span>
                                            <span>Revenue: <span className="font-medium text-foreground">₹{listing.revenue}/mo</span></span>
                                            <span>Open Issues: <span className="font-medium text-foreground">{listing.issues}</span></span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-center">
                                        <Button variant="outline" size="sm"><Pencil className="mr-2 h-4 w-4"/>Edit</Button>
                                        <Button variant="secondary" size="sm"><Eye className="mr-2 h-4 w-4"/>Details</Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Pending Requests Highlight */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {features.map((feature) => (
                            <Card key={feature.title} className={feature.id === 'bookings' && pendingBookings.length > 0 ? "border-primary shadow-md ring-1 ring-primary/20" : ""}>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between text-lg font-headline">
                                        <div className="flex items-center gap-2">
                                            {feature.id === 'bookings' ? <FileText className="text-primary h-5 w-5"/> : 
                                             feature.id === 'customers' ? <Users className="text-primary h-5 w-5"/> :
                                             feature.id === 'reviews' ? <Star className="text-primary h-5 w-5"/> :
                                             <BadgeCheck className="text-primary h-5 w-5"/>}
                                            {feature.title}
                                        </div>
                                        {feature.id === 'bookings' && pendingBookings.length > 0 && (
                                            <Badge variant="destructive">{pendingBookings.length} NEW</Badge>
                                        )}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                                </CardContent>
                                <CardFooter>
                                    {feature.id === 'bookings' ? <BookingRequestsDialog /> : <Button variant="secondary" className="w-full">Manage</Button>}
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>

                <div className="space-y-8">
                     {/* Earnings Summary */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><DollarSign className="text-primary"/> Payments & Earnings</CardTitle>
                             <CardDescription>Your financial summary and payout details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="p-4 bg-muted/50 rounded-lg text-center">
                                <p className="text-sm text-muted-foreground">Current Balance</p>
                                <p className="text-3xl font-bold font-headline text-primary">₹1,56,000</p>
                           </div>
                           <div className="text-sm space-y-2">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Next Payout:</span>
                                <span className="font-medium">05 Sep 2024</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Last Month's Earnings:</span>
                                <span className="font-medium">₹2,80,000</span>
                            </div>
                           </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-2">
                            <Button className="w-full">Request Transfer</Button>
                            <Button variant="secondary" className="w-full"><Download className="mr-2 h-4 w-4"/> View Statements</Button>
                        </CardFooter>
                    </Card>
                    
                    {/* Real-time Student Inquiries */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline">
                                <MessageSquare className="text-primary"/> Student Inquiries
                                {realTimeInquiries && realTimeInquiries.length > 0 && (
                                    <Badge variant="destructive" className="ml-2">{realTimeInquiries.length}</Badge>
                                )}
                            </CardTitle>
                             <CardDescription>Respond to messages from potential tenants in real-time.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {inquiriesLoading && (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                </div>
                            )}
                            
                            {!inquiriesLoading && realTimeInquiries?.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-8">No messages received yet.</p>
                            )}

                            {realTimeInquiries?.map((inquiry, i) => (
                                <div key={i} className="flex gap-3 border-b pb-4 last:border-0">
                                    <Avatar>
                                        <AvatarImage src={placeholderImages.avatar.src} />
                                        <AvatarFallback>{inquiry.senderName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <div className="truncate">
                                                <p className="font-semibold text-sm truncate">{inquiry.senderName}</p>
                                                <p className="text-xs text-muted-foreground truncate">{inquiry.hostelName}</p>
                                            </div>
                                             <p className="text-[10px] text-muted-foreground whitespace-nowrap">
                                                Just now
                                             </p>
                                        </div>
                                        <div className="text-sm text-muted-foreground bg-muted/50 p-2 rounded-md mt-1 break-words line-clamp-2">
                                            {inquiry.message}
                                        </div>
                                        <div className="flex gap-2 mt-2">
                                            <InquiryReplyDialog inquiry={inquiry} />
                                            <Button variant="outline" size="sm" className="flex-1 h-8">Archive</Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter>
                            <Button variant="secondary" className="w-full">View All Inquiries</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
