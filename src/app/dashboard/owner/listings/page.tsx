import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building, PlusCircle, Edit, Eye } from "lucide-react";

const listings = [
    { name: "Vidarbha PG", occupancy: "92%", revenue: 92000, issues: 0, status: "Active" },
    { name: "Sadar Scholars Den", occupancy: "85%", revenue: 64000, issues: 2, status: "Active" },
    { name: "Orange City Living", occupancy: "100%", revenue: 120000, issues: 1, status: "Under Review" },
    { name: "Lakeview Student Accommodations", occupancy: "75%", revenue: 75000, issues: 5, status: "Active" },
    { name: "Downtown Dorms", occupancy: "0%", revenue: 0, issues: 0, status: "Inactive" },
];

export default function OwnerListingsPage() {
    return (
        <div className="p-6 md:p-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">My Listings</h1>
                    <p className="text-muted-foreground mt-2">Manage your hostel properties.</p>
                </div>
                <Button>
                    <PlusCircle className="mr-2"/> Add New Listing
                </Button>
            </header>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Building /> All Properties</CardTitle>
                    <CardDescription>
                        An overview of all your registered properties on StudentStay.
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
                                            <Button variant="outline" size="icon" className="h-8 w-8">
                                                <Edit className="h-4 w-4" />
                                                <span className="sr-only">Edit</span>
                                            </Button>
                                            <Button variant="outline" size="icon" className="h-8 w-8">
                                                <Eye className="h-4 w-4" />
                                                <span className="sr-only">View</span>
                                            </Button>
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
