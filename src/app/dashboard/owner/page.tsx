"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BedDouble, MessageSquare, DollarSign, PlusCircle, Clock, Users, FileText, CheckCircle, XCircle, Loader2, Calendar, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import placeholderImages from "@/app/lib/placeholder-images.json";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, doc, updateDoc, deleteDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/use-memo-firebase";
import { Inquiry, Booking } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ScrollArea } from "@/components/ui/scroll-area";

function InquiryReplyDialog({ inquiry }: { inquiry: Inquiry }) {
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
                <div className="py-4">
                    <Textarea placeholder="Type your message here..." />
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button>Send Reply</Button></DialogClose>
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
            .then(() => {
                toast({ title: `Booking ${newStatus === 'confirmed' ? 'Confirmed' : 'Rejected'}` });
            })
            .catch(async () => {
                const permissionError = new FirestorePermissionError({
                    path: bookingRef.path,
                    operation: 'update',
                    requestResourceData: { status: newStatus }
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleDeleteBooking = (bookingId: string) => {
        if (!db) return;
        const bookingRef = doc(db, "bookings", bookingId);
        deleteDoc(bookingRef).catch(async () => {
            const permissionError = new FirestorePermissionError({ path: bookingRef.path, operation: 'delete' });
            errorEmitter.emit('permission-error', permissionError);
        });
    };

    return (
        <Dialog>
            <DialogTrigger asChild><Button variant="secondary" className="w-full">Manage Requests</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2"><FileText className="text-primary"/> Booking Requests</DialogTitle>
                    <DialogDescription>Review student stay details and roommate preferences.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-4">
                        {loading && <div className="flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                        {!loading && bookings?.length === 0 && <p className="text-center text-muted-foreground py-8">No active requests.</p>}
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
                                        <div className="flex items-center gap-2">
                                            <Badge variant={req.status === 'pending' ? 'secondary' : req.status === 'confirmed' ? 'default' : 'destructive'} className="text-[10px]">
                                                {req.status}
                                            </Badge>
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteBooking(req.id!)}><Trash2 className="h-3 w-3" /></Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3">
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="flex items-center gap-1"><Calendar className="h-3 w-3"/> {req.moveInDate || 'TBD'}</div>
                                        <div className="flex items-center gap-1"><Clock className="h-3 w-3"/> {req.duration}</div>
                                    </div>
                                    {req.preferences && (
                                        <div className="text-[11px] bg-muted/50 p-2 rounded space-y-1">
                                            <p>• Cleanliness: {req.preferences.cleanliness}</p>
                                            <p>• Noise Level: {req.preferences.noiseLevel}</p>
                                            <p>• Study: {req.preferences.studyHabits}</p>
                                        </div>
                                    )}
                                </CardContent>
                                {req.status === 'pending' && (
                                    <CardFooter className="p-2 gap-2 bg-muted/10">
                                        <Button size="sm" variant="outline" className="flex-1 bg-green-50 text-green-700" onClick={() => handleStatusUpdate(req.id!, 'confirmed')}>Accept</Button>
                                        <Button size="sm" variant="outline" className="flex-1 bg-red-50 text-red-700" onClick={() => handleStatusUpdate(req.id!, 'rejected')}>Deny</Button>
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
                studyHabits: "Regular study schedule",
                interests: "Music",
                sleepSchedule: "Early bird"
            },
            createdAt: serverTimestamp(),
        };
        addDoc(collection(db, "bookings"), testBooking)
            .then(() => toast({ title: "Test Request Sent" }))
            .finally(() => setIsGenerating(false));
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-headline font-bold text-primary">Owner Dashboard</h1>
                    <p className="text-muted-foreground text-sm">Real-time management center.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleCreateTestBooking} disabled={isGenerating}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Simulate Booking
                </Button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><BedDouble /> My Properties</CardTitle></CardHeader>
                        <CardContent className="space-y-2">
                            {["Vidarbha PG", "Sadar Scholars Den"].map(name => (
                                <div key={name} className="p-3 border rounded-lg flex justify-between items-center">
                                    <span className="font-medium text-sm">{name}</span>
                                    <Badge variant="outline">Active</Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2"><FileText /> Booking Requests</CardTitle>
                                {bookings?.filter(b => b.status === 'pending').length! > 0 && <Badge variant="destructive">NEW</Badge>}
                            </div>
                        </CardHeader>
                        <CardContent><p className="text-sm text-muted-foreground">Manage incoming student requests and lifestyle profiles.</p></CardContent>
                        <CardFooter><BookingRequestsDialog /></CardFooter>
                    </Card>
                </div>

                <div className="space-y-8">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><MessageSquare /> Inquiries</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            {inquiriesLoading && <div className="flex justify-center"><Loader2 className="h-4 w-4 animate-spin" /></div>}
                            {inquiries?.length === 0 && <p className="text-xs text-muted-foreground text-center">No messages.</p>}
                            {inquiries?.map((inquiry, i) => (
                                <div key={i} className="flex gap-3 border-b pb-3 last:border-0">
                                    <Avatar className="h-8 w-8"><AvatarFallback>{inquiry.senderName[0]}</AvatarFallback></Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-xs truncate">{inquiry.senderName}</p>
                                        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1">{inquiry.message}</p>
                                        <div className="mt-2"><InquiryReplyDialog inquiry={inquiry} /></div>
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