
"use client"

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building, PlusCircle, Edit, Eye, Loader2, Users, FileText, Trash2 } from "lucide-react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, doc, updateDoc, deleteDoc } from "firebase/firestore";
import type { Hostel, Booking } from "@/lib/types";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
            .then(() => {
                const message = status === 'confirmed' ? 'Request Accepted' : 'Request Denied';
                const description = status === 'confirmed' ? 'Student has been notified via email.' : 'Booking request cancelled.';
                toast({ title: message, description });
            })
            .catch(async () => {
                const err = new FirestorePermissionError({ path: ref.path, operation: 'update', requestResourceData: { status } });
                errorEmitter.emit('permission-error', err);
            });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <button className="font-black text-primary hover:underline">{hostel.name}</button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden shadow-2xl rounded-3xl border-none">
                <DialogHeader className="p-8 border-b bg-primary text-primary-foreground">
                    <DialogTitle className="font-headline text-3xl font-black tracking-tight">{hostel.name}</DialogTitle>
                    <DialogDescription className="text-primary-foreground/80 font-medium text-base mt-1">Management Overview</DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex flex-col">
                    <div className="p-8 bg-muted/10 border-b">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-muted-foreground">
                                    <span>Occupancy</span>
                                    <span>{occupied} / {capacity} Beds</span>
                                </div>
                                <Progress value={occupancyRate} className="h-3 bg-muted" />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1 p-4 bg-white rounded-2xl border border-primary/5 text-center">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground">Rooms</p>
                                    <p className="text-xl font-black text-primary">{hostel.studentRooms || '-'}</p>
                                </div>
                                <div className="flex-1 p-4 bg-white rounded-2xl border border-primary/5 text-center">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground">Price</p>
                                    <p className="text-xl font-black text-primary">₹{hostel.price}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Tabs defaultValue="requests" className="flex-1 flex flex-col overflow-hidden">
                        <TabsList className="mx-8 mt-6 bg-muted/20 p-1 rounded-xl h-12">
                            <TabsTrigger value="requests" className="flex-1 font-black text-[10px] uppercase rounded-lg">Pending ({pending.length})</TabsTrigger>
                            <TabsTrigger value="residents" className="flex-1 font-black text-[10px] uppercase rounded-lg">Running ({confirmed.length})</TabsTrigger>
                        </TabsList>

                        <TabsContent value="requests" className="flex-1 p-8 overflow-y-auto">
                            <div className="space-y-4">
                                {pending.map(req => (
                                    <div key={req.id} className="flex items-center justify-between p-4 border rounded-2xl bg-card">
                                        <div>
                                            <p className="font-black text-primary">{req.studentName}</p>
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">{req.moveInDate} • {req.duration}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button size="sm" className="h-8 rounded-lg bg-green-600 font-black" onClick={() => handleAction(req.id!, 'confirmed')}>Accept</Button>
                                            <Button size="sm" variant="outline" className="h-8 rounded-lg font-black" onClick={() => handleAction(req.id!, 'rejected')}>Deny</Button>
                                        </div>
                                    </div>
                                ))}
                                {pending.length === 0 && <p className="text-center py-10 text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-30">No pending requests</p>}
                            </div>
                        </TabsContent>

                        <TabsContent value="residents" className="flex-1 p-8 overflow-y-auto">
                            <div className="space-y-4">
                                {confirmed.map(res => (
                                    <div key={res.id} className="flex items-center justify-between p-4 border rounded-2xl bg-primary/[0.02]">
                                        <div>
                                            <p className="font-black text-primary">{res.studentName}</p>
                                            <p className="text-[9px] font-bold text-muted-foreground uppercase">Joined {res.moveInDate}</p>
                                        </div>
                                        <Badge className="bg-green-600 font-black text-[8px] h-5 px-2">ACTIVE</Badge>
                                    </div>
                                ))}
                                {confirmed.length === 0 && <p className="text-center py-10 text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-30">No active residents</p>}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                <DialogFooter className="p-6 border-t bg-muted/5">
                    <DialogClose asChild><Button variant="outline" className="font-black h-11 rounded-xl">Close</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function EditListingDialog({ listing }: { listing: Hostel }) {
    const [open, setOpen] = React.useState(false);
    const [name, setName] = React.useState(listing.name);
    const [price, setPrice] = React.useState(listing.price);
    const db = useFirestore();
    const { toast } = useToast();

    const handleSaveChanges = () => {
        if (!db || !listing.id) return;
        
        const ref = doc(db, "hostels", String(listing.id));
        updateDoc(ref, { name, price })
            .then(() => {
                toast({ title: "Updated", description: "Listing changes saved." });
                setOpen(false);
            })
            .catch(async () => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: ref.path,
                    operation: 'update',
                    requestResourceData: { name, price }
                }));
            });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg">
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl border-none shadow-2xl">
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl font-black text-primary">Edit Listing</DialogTitle>
                    <DialogDescription className="font-medium">Update core details for {listing.name}.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-6">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Property Name</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl"/>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="price" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Monthly Rent (₹)</Label>
                        <Input id="price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="h-12 rounded-xl"/>
                    </div>
                </div>
                <DialogFooter className="gap-3 sm:gap-0">
                    <DialogClose asChild><Button variant="outline" className="font-black rounded-xl">Cancel</Button></DialogClose>
                    <Button onClick={handleSaveChanges} className="font-black rounded-xl">Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function DeleteListingDialog({ listing }: { listing: Hostel }) {
    const db = useFirestore();
    const { toast } = useToast();
    const [isDeleting, setIsDeleting] = React.useState(false);

    const handleDelete = async () => {
        if (!db || !listing.id) return;
        setIsDeleting(true);
        
        const ref = doc(db, "hostels", String(listing.id));
        deleteDoc(ref)
            .then(() => {
                toast({ title: "Listing Deleted", description: "The property has been removed from your inventory." });
            })
            .catch(async () => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: ref.path,
                    operation: 'delete'
                }));
            })
            .finally(() => setIsDeleting(false));
    }

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-destructive/20 text-destructive hover:bg-destructive/5 transition-colors">
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl border-none shadow-2xl">
                <AlertDialogHeader>
                    <AlertDialogTitle className="font-headline text-2xl font-black text-destructive">Delete Listing?</AlertDialogTitle>
                    <AlertDialogDescription className="font-medium text-muted-foreground">
                        This action cannot be undone. This will permanently delete the <strong>{listing.name}</strong> listing and remove its data from our servers.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-3 sm:gap-0 mt-4">
                    <AlertDialogCancel asChild>
                        <Button variant="outline" className="font-black rounded-xl">Cancel</Button>
                    </AlertDialogCancel>
                    <AlertDialogAction asChild>
                        <Button 
                            onClick={handleDelete} 
                            disabled={isDeleting}
                            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground font-black rounded-xl"
                        >
                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete Property"}
                        </Button>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default function OwnerListingsPage() {
    const { user } = useUser();
    const db = useFirestore();

    const hostelsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "hostels"), where("ownerUid", "==", user.uid));
    }, [db, user?.uid]);

    const bookingsQuery = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "bookings"), where("ownerId", "==", user.uid));
    }, [db, user?.uid]);

    const { data: hostels, isLoading: hostelsLoading } = useCollection<Hostel>(hostelsQuery);
    const { data: bookings, isLoading: bookingsLoading } = useCollection<Booking>(bookingsQuery);

    return (
        <div className="p-6 md:p-12">
            <header className="mb-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-black text-primary tracking-tight">Inventory Overview</h1>
                    <p className="text-muted-foreground mt-2 font-medium">Manage and track occupancy across your student nests.</p>
                </div>
                <Button asChild className="rounded-xl shadow-lg font-black h-12 px-8">
                    <Link href="/become-a-host">
                        <PlusCircle className="mr-2 h-5 w-5"/> Add New Nest
                    </Link>
                </Button>
            </header>

            <Card className="rounded-3xl border-primary/5 shadow-2xl overflow-hidden bg-card">
                <CardHeader className="bg-muted/5 border-b p-8">
                    <CardTitle className="flex items-center gap-3 font-headline font-black text-2xl text-primary"><Building className="h-6 w-6" /> Portfolio Inventory</CardTitle>
                    <CardDescription className="text-sm font-medium">
                        Click on a property name to manage occupancy and review specific booking requests.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {hostelsLoading || bookingsLoading ? (
                        <div className="flex justify-center py-24">
                            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                        </div>
                    ) : hostels && hostels.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/10 border-b">
                                    <TableHead className="font-black uppercase text-[10px] tracking-widest h-14 px-8">Property</TableHead>
                                    <TableHead className="font-black uppercase text-[10px] tracking-widest h-14">Occupancy Status</TableHead>
                                    <TableHead className="hidden md:table-cell font-black uppercase text-[10px] tracking-widest h-14 text-right">Rent</TableHead>
                                    <TableHead className="font-black uppercase text-[10px] tracking-widest h-14 text-right px-8">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {hostels.map((listing) => {
                                    const propertyBookings = bookings?.filter(b => String(b.hostelId) === String(listing.id)) || [];
                                    const occupied = propertyBookings.filter(b => b.status === 'confirmed').length;
                                    const capacity = listing.totalCapacity || 10;
                                    const ratio = Math.round((occupied / capacity) * 100);

                                    return (
                                        <TableRow key={listing.id} className="hover:bg-muted/5 transition-colors group">
                                            <TableCell className="px-8 py-6">
                                                <PropertyManagementDialog hostel={listing} bookings={bookings || []} />
                                                <p className="text-[9px] font-black text-muted-foreground uppercase mt-1 tracking-tighter">{listing.area}, Nagpur</p>
                                            </TableCell>
                                            <TableCell className="py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-24">
                                                        <Progress value={ratio} className="h-2" />
                                                    </div>
                                                    <span className="text-[10px] font-black text-primary">{occupied} / {capacity} Beds</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell text-right font-black py-6">₹{listing.price.toLocaleString()}</TableCell>
                                            <TableCell className="text-right px-8 py-6">
                                                <div className="flex justify-end gap-3">
                                                    <EditListingDialog listing={listing} />
                                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" asChild>
                                                        <Link href={`/hostels/${listing.id}`}>
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                    <DeleteListingDialog listing={listing} />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-32 px-8">
                            <div className="bg-muted/10 h-24 w-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                                <Building className="h-10 w-10 text-muted-foreground/20" />
                            </div>
                            <p className="text-xl font-black text-primary tracking-tight">No properties registered</p>
                            <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto font-medium">Click the button in the top right to start your hosting journey.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
