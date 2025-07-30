"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BedDouble, BarChart2, MessageSquare, DollarSign, PlusCircle, User, Clock, TrendingUp, Download, Building, Users, Flag, BarChartBig, Star, Shield, Settings, FileText, Lightbulb, BadgeCheck, Pencil, Eye, X } from "lucide-react";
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

const inquiries = [
    { name: "Rahul Singh", message: "Is the single room still available for August?", time: "2 hours ago", hostel: "Vidarbha PG" },
    { name: "Ananya Desai", message: "Do you provide a discount for a full year booking?", time: "1 day ago", hostel: "Sadar Scholars Den" }
]

const features = [
    { id: "bookings", title: "Booking Requests", icon: FileText, description: "Manage incoming student bookings." },
    { id: "customers", title: "Customer Management", icon: Users, description: "View tenants and send reminders." },
    { id: "reviews", title: "Reviews & Reputation", icon: Star, description: "Reply to reviews and track your score." },
    { id: "verification", title: "Trust & Verification", icon: BadgeCheck, description: "Upload documents for verification." },
    { id: "suggestions", title: "Suggestions & Tips", icon: Lightbulb, description: "Get AI-powered tips to improve." },
    { id: "settings", title: "Settings", icon: Settings, description: "Update your profile and payment info." },
];

function EditListingDialog({ listingName }: { listingName: string}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm"><Pencil className="mr-2"/>Edit</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit {listingName}</DialogTitle>
                    <DialogDescription>Update the details for your listing. Click save when you're done.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" defaultValue={listingName} className="col-span-3"/>
                    </div>
                     <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="price" className="text-right">Price/Month</Label>
                        <Input id="price" type="number" defaultValue="92000" className="col-span-3"/>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="submit">Save Changes</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function ViewListingDialog({ listingName }: { listingName: string}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" size="sm"><Eye className="mr-2"/>View Details</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{listingName} - Details</DialogTitle>
                </DialogHeader>
                 <div className="text-sm text-muted-foreground">
                    <p><strong>Occupancy:</strong> 92%</p>
                    <p><strong>Monthly Revenue:</strong> ₹92,000</p>
                    <p><strong>Status:</strong> Active</p>
                    <p><strong>Open Issues:</strong> 0</p>
                 </div>
            </DialogContent>
        </Dialog>
    )
}

function TransferDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button className="w-full">Request Transfer</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Request Fund Transfer</DialogTitle>
                    <DialogDescription>Your current balance is ₹1,56,000. Enter the amount to transfer to your linked bank account.</DialogDescription>
                </DialogHeader>
                 <div className="grid gap-4 py-4">
                    <div className="grid items-center grid-cols-4 gap-4">
                        <Label htmlFor="amount" className="text-right">Amount</Label>
                        <Input id="amount" type="number" placeholder="e.g., 50000" className="col-span-3"/>
                    </div>
                 </div>
                 <DialogFooter>
                    <DialogClose asChild><Button>Confirm Transfer</Button></DialogClose>
                 </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function StatementsDialog() {
    const statements = [
        { month: "August 2024", amount: "₹2,80,000" },
        { month: "July 2024", amount: "₹2,75,000" },
        { month: "June 2024", amount: "₹2,60,000" },
    ];
    return (
        <Dialog>
            <DialogTrigger asChild><Button variant="secondary" className="w-full"><Download className="mr-2"/> View Statements</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Monthly Statements</DialogTitle>
                    <DialogDescription>Download your past earnings statements.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 pt-4">
                    {statements.map(s => (
                        <div key={s.month} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                                <p className="font-medium">{s.month}</p>
                                <p className="text-sm text-muted-foreground">Total Payout: {s.amount}</p>
                            </div>
                            <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4"/> Download</Button>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

function InquiryReplyDialog({inquiry}: {inquiry: typeof inquiries[0]}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" className="flex-1 h-8">Reply</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reply to {inquiry.name}</DialogTitle>
                    <DialogDescription>
                        <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded-md mt-2">{inquiry.message}</p>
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


function FeatureDialog({ feature }: { feature: any }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full">Manage</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><feature.icon className="text-primary h-5 w-5"/>{feature.title}</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    <p className="text-muted-foreground">This is a placeholder for the '{feature.title}' feature. Full functionality would be built out here.</p>
                </div>
            </DialogContent>
        </Dialog>
    );
}


export default function OwnerDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Owner Dashboard</h1>
                <p className="text-muted-foreground mt-2">Welcome back! Here's what's happening with your properties.</p>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column */}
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
                                        <EditListingDialog listingName={listing.name} />
                                        <ViewListingDialog listingName={listing.name} />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Occupancy Analytics */}
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><BarChart2 className="text-primary"/> Insights & Analytics</CardTitle>
                            <CardDescription>Overall occupancy rate and performance across all your listings.</CardDescription>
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
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent indicator="line" />}
                                    />
                                    <Area
                                        dataKey="occupancy"
                                        type="natural"
                                        fill="var(--color-occupancy)"
                                        fillOpacity={0.4}
                                        stroke="var(--color-occupancy)"
                                        stackId="a"
                                    />
                                </AreaChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {features.map((feature) => (
                            <Card key={feature.title}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg font-headline"><feature.icon className="text-primary h-5 w-5"/>{feature.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                                </CardContent>
                                <CardFooter>
                                    <FeatureDialog feature={feature} />
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                     {/* Earnings */}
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
                            <TransferDialog />
                            <StatementsDialog />
                        </CardFooter>
                    </Card>
                    
                    {/* Inquiries */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><MessageSquare className="text-primary"/> Student Inquiries</CardTitle>
                             <CardDescription>Respond to the latest messages from potential tenants.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {inquiries.map((inquiry, i) => (
                                <div key={i} className="flex gap-3">
                                    <Avatar>
                                        <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="student photo"/>
                                        <AvatarFallback>{inquiry.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-semibold text-sm">{inquiry.name}</p>
                                                <p className="text-xs text-muted-foreground">{inquiry.hostel}</p>
                                            </div>
                                             <p className="text-xs text-muted-foreground">{inquiry.time}</p>
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-1 bg-muted/50 p-2 rounded-md">{inquiry.message}</p>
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
