"use client"

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building, PlusCircle, Edit, Eye } from "lucide-react";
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

const listings = [
    { name: "Vidarbha PG", occupancy: "92%", revenue: 92000, issues: 0, status: "Active" },
    { name: "Sadar Scholars Den", occupancy: "85%", revenue: 64000, issues: 2, status: "Active" },
    { name: "Orange City Living", occupancy: "100%", revenue: 120000, issues: 1, status: "Under Review" },
    { name: "Lakeview Student Accommodations", occupancy: "75%", revenue: 75000, issues: 5, status: "Active" },
    { name: "Downtown Dorms", occupancy: "0%", revenue: 0, issues: 0, status: "Inactive" },
];

type Listing = typeof listings[0];

function EditListingDialog({ listing }: { listing: Listing }) {
    const [open, setOpen] = React.useState(false);
    const [name, setName] = React.useState(listing.name);
    const [price, setPrice] = React.useState(listing.revenue);

    const handleSaveChanges = () => {
        console.log("Saving changes:", { name, price });
        setOpen(false);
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

function ViewListingDialog({ listing }: { listing: Listing }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8">
                    <Eye className="h-4 w-4" />
                    <span className="sr-only">View</span>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{listing.name} - Details</DialogTitle>
                </DialogHeader>
                 <div className="text-sm text-muted-foreground space-y-2 py-4">
                    <p><strong>Occupancy:</strong> {listing.occupancy}</p>
                    <p><strong>Monthly Revenue:</strong> ₹{listing.revenue.toLocaleString()}</p>
                    <p><strong>Status:</strong> {listing.status}</p>
                    <p><strong>Open Issues:</strong> {listing.issues}</p>
                 </div>
                 <DialogFooter>
                    <DialogClose asChild><Button>Close</Button></DialogClose>
                 </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default function OwnerListingsPage() {
    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">My Listings</h1>
                    <p className="text-muted-foreground mt-2">Manage your hostel properties.</p>
                </div>
                <Button asChild>
                    <Link href="/become-a-host">
                        <PlusCircle className="mr-2 h-4 w-4"/> Add New Listing
                    </Link>
                </Button>
            </header>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Building className="h-5 w-5" /> All Properties</CardTitle>
                    <CardDescription>
                        An overview of all your registered properties on Neat Easy.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Property Name</TableHead>
                                <TableHead className="hidden sm:table-cell">Occupancy</TableHead>
                                <TableHead className="hidden md:table-cell text-right">Monthly Revenue (Est.)</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {listings.map((listing) => (
                                <TableRow key={listing.name}>
                                    <TableCell className="font-medium">{listing.name}</TableCell>
                                    <TableCell className="hidden sm:table-cell">{listing.occupancy}</TableCell>
                                    <TableCell className="hidden md:table-cell text-right">₹{listing.revenue.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={
                                                listing.status === 'Active' ? 'default' : 
                                                listing.status === 'Under Review' ? 'secondary' : 'destructive'
                                            }
                                            className={
                                                listing.status === 'Active' ? 'bg-green-100 text-green-800' :
                                                listing.status === 'Under Review' ? 'bg-yellow-100 text-yellow-800' : ''
                                            }
                                        >
                                            {listing.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <EditListingDialog listing={listing} />
                                            <ViewListingDialog listing={listing} />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
