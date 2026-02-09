
"use client"

import * as React from "react"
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
import { Textarea } from "@/components/ui/textarea";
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
    { month: "Jan", occupancy: 65 },
    { month: "Feb", occupancy: 72 },
    { month: "Mar", occupancy: 80 },
    { month: "Apr", occupancy: 85 },
    { month: "May", occupancy: 90 },
    { month: "Jun", occupancy: 78 },
  ]

const chartConfig = {
    occupancy: {
      label: "Occupancy (%)",
      color: "hsl(var(--primary))",
    },
}

const localListings = [
    { name: "Vidarbha PG", occupancy: "92%", revenue: 92000, issues: 0, status: "Active" },
    { name: "Sadar Scholars Den", occupancy: "85%", revenue: 64000, issues: 2, status: "Active" },
    { name: "Orange City Living", occupancy: "100%", revenue: 120000, issues: 1, status: "Under Review" },
]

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
                        Message: "{inquiry.message}"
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
                toast({ title: `Booking ${newStatus === 'confirmed' ? 'Confirmed' : 'Rejected'}`, description: `Updated status to ${newStatus}.` });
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
            <DialogTrigger asChild><Button variant="secondary" className="w-full">Manage Requests</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2"><FileText className="text-primary"/> Booking Requests</DialogTitle>
                    <DialogDescription>Review detailed booking requests from students.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-6">
                        {loading && <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                        
                        {!loading && (!bookings || bookings.length === 0) && (
                            <p className="text-sm text-muted-foreground text-center py-8 border-2 border-dashed rounded-lg">No active booking requests found.</p>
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
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleDeleteBooking(req.id!)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-xs">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-3.5 w-3.5 text-primary" />
                                            <span>Move-in: {req.moveInDate || 'TBD'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-3.5 w-3.5 text-primary" />
                                            <span>Duration: {req.duration}</span>
                                        </div>
                                    </div>
                                    
                                    {req.preferences && (
                                        <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Lifestyle Preferences</p>
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                                                <p>• Clean: {req.preferences.cleanliness}</p>
                                                <p>• Noise: {req.preferences.noiseLevel}</p>
                                                <p>• Study: {req.preferences.studyHabits}</p>
                                                <p>• Sleep: {req.preferences.sleepSchedule}</p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                                {req.status === 'pending' && (
                                    <CardFooter className="bg-muted/10 p-3 flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(req.id!, 'confirmed')} className="flex-1 bg-green-50 text-green-700 hover:bg-green-100">
                                            <CheckCircle className="mr-2 h-4 w-4"/>Confirm
                                        </Button>
                                        <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(req.id!, 'rejected')} className="flex-1 bg-red-50 text-red-700 hover:bg-red-100">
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
        return query(collection(db, "inquiries"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(collection(db, "bookings"), where("ownerUid", "==", user.uid));
    }, [db, user]);

    const { data: inquiries, loading: inquiriesLoading } = useCollection<Inquiry>(inquiriesQuery);
    const { data: bookings, loading: bookingsLoading } = useCollection<Booking>(bookingsQuery);

    const pendingCount = bookings?.filter(b => b.status === 'pending').length || 0;

    const handleCreateTestBooking = () => {
        if (!user || !db) return;
        setIsGenerating(true);
        const testBooking: Partial<Booking> = {
            studentUid: "tester-student-id",
            studentName: "Test Student",
            ownerUid: user.uid,
            hostelId: 1,
            hostelName: "Vidarbha PG (Mock)",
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
                toast({ title: "Test Booking Created", description: "You can now view this in 'Manage Requests'." });
            })
            .finally(() => setIsGenerating(false));
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Owner Dashboard</h1>
                    <p className="text-muted-foreground mt-2">Real-time property management and student inquiries.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleCreateTestBooking} disabled={isGenerating}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Test Request Pipeline
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Listings Summary */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2 font-headline"><BedDouble className="text-primary"/> My Properties</CardTitle>
                            <Button size="sm"><PlusCircle className="mr-2"/>Add Listing</Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {localListings.map(listing => (
                                <div key={listing.name} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div>
                                        <p className="font-semibold">{listing.name}</p>
                                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                                            <span>Occupancy: <span className="font-medium text-foreground">{listing.occupancy}</span></span>
                                            <span>Revenue: <span className="font-medium text-foreground">₹{listing.revenue}/mo</span></span>
                                        </div>
                                    </div>
                                    <Badge variant={listing.status === 'Active' ? 'default' : 'secondary'}>{listing.status}</Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Booking Requests Feature */}
                    <Card className={pendingCount > 0 ? "border-primary shadow-md" : ""}>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2 text-lg font-headline"><FileText className="text-primary"/> Booking Requests</CardTitle>
                                {pendingCount > 0 && <Badge variant="destructive">{pendingCount} NEW</Badge>}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Manage incoming student bookings and roommate preferences.</p>
                        </CardContent>
                        <CardFooter>
                            <BookingRequestsDialog />
                        </CardFooter>
                    </Card>
                </div>

                <div className="space-y-8">
                    {/* Payments */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><DollarSign className="text-primary"/> Wallet</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="p-4 bg-muted/50 rounded-lg text-center">
                                <p className="text-sm text-muted-foreground">Balance</p>
                                <p className="text-3xl font-bold font-headline text-primary">₹1,56,000</p>
                           </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full">Request Payout</Button>
                        </CardFooter>
                    </Card>
                    
                    {/* Real-time Student Inquiries */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline">
                                <MessageSquare className="text-primary"/> Inquiries
                                {inquiries && inquiries.length > 0 && (
                                    <Badge variant="destructive" className="ml-2">{inquiries.length}</Badge>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {inquiriesLoading && <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                            
                            {!inquiriesLoading && (!inquiries || inquiries.length === 0) && (
                                <p className="text-xs text-muted-foreground text-center py-4">No recent messages.</p>
                            )}

                            {inquiries?.map((inquiry, i) => (
                                <div key={i} className="flex gap-3 border-b pb-4 last:border-0">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={placeholderImages.avatar.src} />
                                        <AvatarFallback>{inquiry.senderName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <p className="font-semibold text-xs truncate">{inquiry.senderName}</p>
                                            <span className="text-[10px] text-muted-foreground">Live</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{inquiry.message}</p>
                                        <div className="flex gap-2 mt-2">
                                            <InquiryReplyDialog inquiry={inquiry} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
