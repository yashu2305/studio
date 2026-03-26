
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Users, Building, Flag, BarChartBig, Search, LineChart, Star, DollarSign, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminDashboardPage() {
    const [revenue, setRevenue] = React.useState({ total: 18000, bookings: 45, commissionRate: 10 });

    return (
        <div className="p-6 md:p-12 bg-background min-h-screen">
            <header className="mb-12">
                <h1 className="text-4xl font-headline font-black text-primary tracking-tight leading-none">Admin Revenue Centre</h1>
                <p className="text-muted-foreground mt-3 font-medium uppercase tracking-widest text-xs">Platform Governance & Financial Oversight</p>
            </header>

            {/* Platform Revenue Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <Card className="rounded-[2.5rem] border-primary/10 shadow-2xl bg-primary text-primary-foreground overflow-hidden relative">
                    <div className="absolute -bottom-6 -right-6 opacity-10"><DollarSign className="h-32 w-32" /></div>
                    <CardHeader>
                        <CardTitle className="text-sm font-black uppercase tracking-widest opacity-70">Platform Commission</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-5xl font-black tracking-tighter">₹{revenue.total.toLocaleString()}</div>
                        <p className="text-xs font-bold mt-2 opacity-80">+12% vs Last Academic Term</p>
                    </CardContent>
                </Card>
                
                <Card className="rounded-[2.5rem] border-primary/5 shadow-2xl bg-card">
                    <CardHeader>
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Total Bookings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-5xl font-black tracking-tighter text-primary">{revenue.bookings}</div>
                        <p className="text-xs font-bold text-muted-foreground mt-2 uppercase tracking-widest">Verified Market Volume</p>
                    </CardContent>
                </Card>

                <Card className="rounded-[2.5rem] border-primary/5 shadow-2xl bg-card">
                    <CardHeader>
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Commission Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-5xl font-black tracking-tighter text-foreground">{revenue.commissionRate}%</div>
                        <p className="text-xs font-bold text-green-600 mt-2 uppercase tracking-widest">Optimized for Growth</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    {/* User Management */}
                    <Card className="rounded-[2.5rem] shadow-xl border-primary/5 overflow-hidden">
                        <CardHeader className="bg-muted/5 border-b p-8">
                            <CardTitle className="flex items-center gap-3 font-headline font-black text-2xl text-primary"><Users className="h-6 w-6" /> User Network</CardTitle>
                            <div className="relative mt-6">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="Search students, owners, or IDs..." className="pl-12 h-12 rounded-2xl bg-background border-primary/10" />
                            </div>
                        </CardHeader>
                        <CardContent className="p-8">
                           <div className="space-y-4">
                               {[1, 2].map(i => (
                                   <div key={i} className="flex items-center justify-between p-4 border rounded-2xl bg-muted/5">
                                       <div className="flex items-center gap-4">
                                           <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-black text-primary">S</div>
                                           <p className="font-bold text-foreground">Verified Student #{i}</p>
                                       </div>
                                       <Button variant="outline" className="rounded-xl font-black h-9">Audit Profile</Button>
                                   </div>
                               ))}
                           </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-10">
                    <Card className="rounded-[2.5rem] shadow-xl border-primary/5 bg-card">
                        <CardHeader className="p-8">
                             <CardTitle className="flex items-center gap-3 font-headline font-black text-xl text-primary"><BarChartBig className="h-5 w-5"/> Market Pulse</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-6">
                           <div className="space-y-4">
                                <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-muted-foreground">
                                    <span>Average Rating</span>
                                    <span className="text-foreground">4.8 / 5.0</span>
                                </div>
                                <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-muted-foreground">
                                    <span>Growth Velocity</span>
                                    <span className="text-green-600 flex items-center gap-1"><TrendingUp className="h-3 w-3" /> +18%</span>
                                </div>
                           </div>
                           <Button className="w-full h-12 rounded-2xl font-black bg-muted/10 hover:bg-muted/20 text-primary border border-primary/10">Full Revenue Report</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
