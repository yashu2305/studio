"use client"

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building, PlusCircle, Edit, Eye, Loader2 } from "lucide-react";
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, doc, updateDoc } from "firebase/firestore";
import type { Hostel } from "@/lib/types";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from "@/hooks/use-toast";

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
                <Button variant="outline" size="icon" className="h-8 w-8">
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit {listing.name}</DialogTitle>
                    <DialogDescription>Update the details for your listing. Click save when you're done.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3"/>
                    </div>
                     <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="price" className="text-right">Price/Month</Label>
                        <Input id="price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="col-span-3"/>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                         <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSaveChanges}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default function OwnerListingsPage() {
    const { user } = useUser();
    const db = useFirestore();

    const q = useMemoFirebase(() => {
        if (!db || !user?.uid) return null;
        return query(collection(db, "hostels"), where("ownerUid", "==", user.uid));
    }, [db, user?.uid]);

    const { data: hostels, isLoading } = useCollection<Hostel>(q);

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-black text-primary tracking-tight">My Listings</h1>
                    <p className="text-muted-foreground mt-2">Manage your hostel properties.</p>
                </div>
                <Button asChild className="rounded-xl shadow-lg font-bold">
                    <Link href="/become-a-host">
                        <PlusCircle className="mr-2 h-4 w-4"/> Add New Listing
                    </Link>
                </Button>
            </header>
            <Card className="rounded-3xl border-primary/5 shadow-xl overflow-hidden bg-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline font-black text-primary"><Building className="h-5 w-5" /> All Properties</CardTitle>
                    <CardDescription>
                        An overview of all your registered properties on Nest Easy.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                        </div>
                    ) : hostels && hostels.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="font-bold uppercase text-[10px] tracking-widest">Property Name</TableHead>
                                    <TableHead className="hidden sm:table-cell font-bold uppercase text-[10px] tracking-widest">Location</TableHead>
                                    <TableHead className="hidden md:table-cell text-right font-bold uppercase text-[10px] tracking-widest">Monthly Rent</TableHead>
                                    <TableHead className="font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                                    <TableHead className="text-right font-bold uppercase text-[10px] tracking-widest">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {hostels.map((listing) => (
                                    <TableRow key={listing.id}>
                                        <TableCell className="font-black text-primary">{listing.name}</TableCell>
                                        <TableCell className="hidden sm:table-cell text-muted-foreground font-medium">{listing.area}, {listing.city}</TableCell>
                                        <TableCell className="hidden md:table-cell text-right font-black">₹{listing.price.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <Badge 
                                                variant="outline"
                                                className="bg-green-50 text-green-700 border-green-200 font-black text-[9px] uppercase"
                                            >
                                                Active
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <EditListingDialog listing={listing} />
                                                <Button variant="outline" size="icon" className="h-8 w-8" asChild>
                                                    <Link href={`/hostels/${listing.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-20 bg-muted/5 rounded-3xl border-2 border-dashed border-primary/10">
                            <Building className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No listings found</p>
                            <p className="text-xs text-muted-foreground mt-1">Start by clicking "Add New Listing" above.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
