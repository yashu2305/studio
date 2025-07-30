import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Users, Building, Flag, BarChartBig, Search, User, Shield, MessageSquare, LineChart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Admin Dashboard</h1>
                <p className="text-muted-foreground mt-2">Oversee the entire Student Nest platform.</p>
            </header>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">10,482</div>
                        <p className="text-xs text-muted-foreground">+5.2% from last month</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
                        <Building className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">1,205</div>
                        <p className="text-xs text-muted-foreground">+12 since last week</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Open Reports</CardTitle>
                        <Flag className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">32</div>
                        <p className="text-xs text-muted-foreground">5 require immediate attention</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
                        <LineChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">99.8%</div>
                        <p className="text-xs text-muted-foreground">Average API uptime</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* User Management */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><Users className="text-primary"/> User Management</CardTitle>
                            <CardDescription>Search for users, view profiles, and take action.</CardDescription>
                             <div className="relative pt-2">
                                <Search className="absolute left-3 top-1/2 -translate-y-[-2px] h-5 w-5 text-muted-foreground" />
                                <Input placeholder="Search by user name, email, or ID..." className="pl-10"/>
                            </div>
                        </CardHeader>
                        <CardContent>
                           {/* Dummy user list */}
                           <div className="space-y-3">
                               <div className="flex items-center justify-between p-2 border rounded-lg">
                                   <p>Rohan Patel (Owner)</p>
                                   <div className="flex gap-2">
                                       <Button variant="outline" size="sm">View Profile</Button>
                                       <Button variant="destructive" size="sm">Suspend</Button>
                                   </div>
                               </div>
                               <div className="flex items-center justify-between p-2 border rounded-lg">
                                   <p>Priya Sharma (Student)</p>
                                   <div className="flex gap-2">
                                       <Button variant="outline" size="sm">View Profile</Button>
                                       <Button variant="destructive" size="sm">Suspend</Button>
                                   </div>
                               </div>
                           </div>
                        </CardContent>
                    </Card>

                    {/* Listing Management */}
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><Building className="text-primary"/> Listing Management</CardTitle>
                            <CardDescription>Review new listings, manage verified statuses, and handle disputes.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                             <div className="flex items-center justify-between p-2 border rounded-lg bg-yellow-50/50">
                                <p>"Orange City Living" is under review.</p>
                                <div className="flex gap-2">
                                    <Button variant="secondary" size="sm">Approve</Button>
                                    <Button variant="outline" size="sm">Reject</Button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-2 border rounded-lg">
                                <p>"Vidarbha PG" requested hygiene verification.</p>
                                <Button variant="secondary" size="sm">Schedule Inspection</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-8">
                    {/* Reported Issues */}
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 font-headline"><Flag className="text-primary"/> Reported Issues</CardTitle>
                             <CardDescription>Address user-reported problems promptly.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="p-3 border rounded-lg bg-red-50/50">
                                <p className="font-semibold text-sm">Report #1204 - Fake Listing</p>
                                <p className="text-xs text-muted-foreground">From: ananya.desai@email.com</p>
                                <Button className="w-full mt-2" size="sm">Investigate</Button>
                            </div>
                             <div className="p-3 border rounded-lg">
                                <p className="font-semibold text-sm">Report #1203 - Payment Dispute</p>
                                <p className="text-xs text-muted-foreground">From: rahul.singh@email.com</p>
                                <Button className="w-full mt-2" size="sm" variant="outline">View Details</Button>
                            </div>
                        </CardContent>
                         <CardFooter>
                            <Button variant="secondary" className="w-full">View All Reports</Button>
                        </CardFooter>
                    </Card>

                     {/* Site Analytics */}
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 font-headline"><BarChartBig className="text-primary"/> Site Analytics</CardTitle>
                             <CardDescription>Overall platform statistics and trends.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                           <p className="flex justify-between"><span>New Signups (24h):</span> <strong>45</strong></p>
                           <p className="flex justify-between"><span>Avg. Listing Rating:</span> <strong className="flex items-center gap-1">4.3 <Star className="h-4 w-4 text-yellow-500"/></strong></p>
                           <p className="flex justify-between"><span>Most Searched Area:</span> <strong>Dharampeth</strong></p>
                        </CardContent>
                        <CardFooter>
                             <Button variant="secondary" className="w-full">Launch Analytics Panel</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
