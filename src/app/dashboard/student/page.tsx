"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { 
    Home, 
    Utensils, 
    Sparkles, 
    CreditCard, 
    Clock, 
    CheckCircle2, 
    XCircle, 
    Loader2, 
    MapPin, 
    CalendarDays, 
    Info, 
    Bell, 
    Receipt,
    ChevronRight,
    Send,
    ShieldCheck,
    Gem,
    Building
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase"
import { collection, query, where, doc } from "firebase/firestore"
import { Booking, Hostel } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

const demoMenu = {
    Monday: { Lunch: "Rajma Chawal, Salad", Dinner: "Paneer Butter Masala, Roti" },
    Tuesday: { Lunch: "Kadhi Pakoda, Rice", Dinner: "Aloo Gobi, Roti" },
    Wednesday: { Lunch: "Chole Bhature", Dinner: "Mix Veg, Roti" },
    Thursday: { Lunch: "Veg Pulao, Raita", Dinner: "Dal Makhani, Roti" },
    Friday: { Lunch: "Sambhar, Rice, Papad", Dinner: "Bhindi Masala, Roti" },
    Saturday: { Lunch: "Aloo Paratha, Curd", Dinner: "Veg Biryani, Raita" },
    Sunday: { Lunch: "Special Thali", Dinner: "Pasta, Garlic Bread" },
}

function MenuDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="flex-1 font-black shadow-sm h-10">
                    <CalendarDays className="mr-2 h-4 w-4" /> Weekly Menu
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl mx-4 border-none shadow-2xl">
                <DialogHeader className="p-6 sm:p-8 border-b bg-muted/10">
                    <DialogTitle className="flex items-center gap-3 font-headline text-xl sm:text-2xl font-black text-primary">
                        <Utensils className="h-6 w-6 text-primary"/> Nagpur Tiffins Menu
                    </DialogTitle>
                    <DialogDescription className="text-sm font-medium">Standard Veg Thali - Weekly Rotation</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6 sm:p-8">
                    <div className="space-y-6">
                        {Object.entries(demoMenu).map(([day, meals]) => (
                            <div key={day} className="group">
                                 <h4 className="font-black text-[10px] uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-primary" /> {day}
                                 </h4>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-muted/20 border border-primary/5 rounded-2xl group-hover:bg-muted/30 transition-colors">
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Lunch</p>
                                        <p className="text-sm font-bold text-primary">{meals.Lunch}</p>
                                    </div>
                                    <div className="border-t sm:border-t-0 sm:border-l border-primary/10 pt-4 sm:pt-0 sm:pl-4">
                                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Dinner</p>
                                        <p className="text-sm font-bold text-primary">{meals.Dinner}</p>
                                    </div>
                                 </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-6 border-t bg-muted/5">
                    <DialogClose asChild><Button variant="outline" className="w-full sm:w-auto font-black">Close Menu</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function MessDetailsDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex-1 font-black shadow-sm h-10 border-primary/10">
                    <Info className="mr-2 h-4 w-4" /> Details
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl shadow-2xl mx-4 border-none">
                <DialogHeader className="pb-4">
                    <DialogTitle className="font-headline text-2xl font-black text-primary">Mess Subscription</DialogTitle>
                    <DialogDescription>Overview of your active meal plan at Nagpur Tiffins.</DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5">
                            <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Starting Date</p>
                            <p className="font-bold text-primary">01 Aug 2024</p>
                        </div>
                        <div className="p-4 bg-muted/20 rounded-2xl border border-primary/5">
                            <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Ending Date</p>
                            <p className="font-bold text-primary">31 Aug 2024</p>
                        </div>
                    </div>

                    <div className="p-5 bg-primary/[0.03] border border-primary/10 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-full text-green-600">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-primary">Payment Status</p>
                                <p className="text-[10px] text-muted-foreground">ID: TXN-99281023</p>
                            </div>
                        </div>
                        <Badge className="bg-green-600 font-black text-[10px]">PAID & VERIFIED</Badge>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button className="w-full h-11 font-black">Close Portal</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    return (
        <div className="p-4 sm:p-8 md:p-12 bg-background min-h-[calc(100vh-60px)]">
            <header className="mb-8 sm:mb-12">
                <div className="space-y-1">
                    <h1 className="text-3xl sm:text-4xl font-headline font-black text-primary tracking-tight leading-none">Nest Tracker</h1>
                    <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">Active Relocation Journey</p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 sm:gap-10">
                 <Card className="xl:col-span-2 flex flex-col shadow-2xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-t-4 border-t-primary animate-in fade-in duration-700">
                    <CardHeader className="p-6 sm:p-10 border-b bg-muted/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="flex items-center gap-3 font-headline text-xl font-black text-primary uppercase">
                                <Home className="h-6 w-6"/> Residency Status
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow p-6 sm:p-10">
                        {/* Information Deleted */}
                    </CardContent>
                </Card>

                <div className="space-y-8 sm:space-y-10">
                    <Card className="shadow-xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-l-4 border-l-orange-400">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary uppercase tracking-tight">
                                <Utensils className="h-4 w-4" /> Active Mess Plan
                            </CardTitle>
                            <Badge className="bg-orange-100 text-orange-700 border-none font-black text-[8px] h-4">VEG</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="h-16 w-16 rounded-[1.25rem] bg-orange-50 flex items-center justify-center text-orange-600 shadow-inner shrink-0 border border-orange-100">
                                    <Utensils className="h-8 w-8" />
                                </div>
                                <div>
                                    <p className="text-lg font-black text-primary tracking-tight">Nagpur Tiffins</p>
                                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Standard Thali Subscription</p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3">
                                <MenuDialog />
                                <MessDetailsDialog />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl border-primary/5 rounded-[2.5rem] overflow-hidden bg-card border-l-4 border-l-primary">
                        <CardHeader className="p-6 border-b bg-muted/5 flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3 font-headline text-base font-black text-primary uppercase tracking-tight">
                                <Sparkles className="h-4 w-4" /> Smart Matcher
                            </CardTitle>
                            <Badge variant="outline" className="text-[8px] font-black h-4 px-1.5 uppercase border-primary/20 bg-primary/5">AI LIVE</Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <p className="text-xs font-medium text-muted-foreground mb-8 leading-relaxed">Our matching engine has analyzed 120+ community members to find your perfect roommates.</p>
                            <Button variant="outline" className="w-full font-black shadow-sm h-12 border-primary/20 group rounded-xl bg-background hover:bg-muted/5 text-[10px] uppercase tracking-widest" asChild>
                                <a href="/roommate-finder">
                                    View Compatibility Matches <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform text-primary" />
                                </a>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
