"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { 
    Home, 
    Utensils, 
    Users, 
    FileText,
    Bell,
    MessageCircle,
    BarChart2,
    Sparkles,
    CreditCard,
    Download,
    CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import Image from "next/image";
import { Separator } from "@/components/ui/separator";
  

const dashboardFeatures = [
    {
        title: "Smart Recommendations",
        description: "AI-powered suggestions to improve your stay.",
        icon: Sparkles,
        details: [
            "Better mess nearby: 'Saoji Express'",
            "Compatible roommates looking now",
            "Alternate hostels students like"
        ],
        action: "Explore Suggestions"
    },
    {
        title: "Roommate Compatibility",
        description: "Check your compatibility score and connect with your roommate.",
        icon: Users,
        details: [
            "You are matched with Priya Sharma",
            "Compatibility Score: High",
            "Common Interests: Reading, Gaming"
        ],
        action: "Message Priya"
    },
    {
        title: "Area Analytics",
        description: "Get insights about your locality's safety, student density, and services.",
        icon: BarChart2,
        details: [
            "Safety Index: 4.2/5 (Safe for students)",
            "62% of VNIT students live here",
            "Nearby: SIM vendors, Xerox, Chemist"
        ],
        action: "View Full Report"
    },
    {
        title: "Peer Community",
        description: "Connect with peers, join forums, and get local help.",
        icon: MessageCircle,
        details: [
            "College-specific forum for VNIT",
            "'New in town?' channel has new messages",
            "Check rental scam alerts"
        ],
        action: "Join Community"
    },
    {
        title: "My Docs",
        description: "Upload and manage your important documents securely.",
        icon: FileText,
        details: [
            "Student ID uploaded",
            "Hostel Agreement uploaded",
            "Mess receipts for August available"
        ],
        action: "Manage Documents"
    },
    {
        title: "Alerts & Reminders",
        description: "Stay on top of important dates and tasks.",
        icon: Bell,
        details: [
            "Rent payment due in 5 days",
            "Your mess plan expires on Aug 31st",
            "College orientation starts in 3 days!"
        ],
        action: "View All Alerts"
    },
];

const demoMenu = {
    Monday: { Lunch: "Rajma Chawal, Salad", Dinner: "Paneer Butter Masala, Roti" },
    Tuesday: { Lunch: "Kadhi Pakoda, Rice", Dinner: "Aloo Gobi, Roti" },
    Wednesday: { Lunch: "Chole Bhature", Dinner: "Mix Veg, Roti" },
    Thursday: { Lunch: "Veg Pulao, Raita", Dinner: "Dal Makhani, Roti" },
    Friday: { Lunch: "Sambhar, Rice, Papad", Dinner: "Bhindi Masala, Roti" },
    Saturday: { Lunch: "Aloo Paratha, Curd", Dinner: "Veg Biryani, Raita" },
    Sunday: { Lunch: "Special Thali", Dinner: "Pasta, Garlic Bread" },
}

function PaymentDialog({ title }: { title: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full"><CreditCard className="mr-2"/>Pay with QR</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>
                    Use your favorite payment app to scan the QR code and complete the payment.
                </DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-4">
                    <Image src="https://placehold.co/250x250.png" width="250" height="250" alt="QR Code" data-ai-hint="qr code" />
                </div>
                <p className="text-center text-sm text-muted-foreground">Waiting for payment confirmation...</p>
            </DialogContent>
        </Dialog>
    )
}

function MenuDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full">View Menu</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><CalendarDays className="text-primary"/> Weekly Menu - Nagpur Tiffins</DialogTitle>
                    <DialogDescription>
                        Here's the meal plan for the upcoming week.
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4 space-y-4">
                    {Object.entries(demoMenu).map(([day, meals]) => (
                        <div key={day}>
                             <h4 className="font-semibold text-md mb-2">{day}</h4>
                             <div className="grid grid-cols-2 gap-4 text-sm p-3 bg-muted/50 rounded-lg">
                                <div>
                                    <p className="font-medium">Lunch</p>
                                    <p className="text-muted-foreground">{meals.Lunch}</p>
                                </div>
                                <div>
                                    <p className="font-medium">Dinner</p>
                                    <p className="text-muted-foreground">{meals.Dinner}</p>
                                </div>
                             </div>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default function StudentDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary mb-2">Student Dashboard</h1>
            <p className="text-muted-foreground mb-8">Welcome back! Here's everything you need for a seamless student life.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                 {/* My Accommodation Card */}
                 <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Home className="text-primary h-6 w-6"/> 
                            <span className="font-headline">My Accommodation</span>
                        </CardTitle>
                        <CardDescription>View your booking, rent details, and contact your host.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-3 text-sm text-muted-foreground">
                        <p className="flex items-start"><span><span className="mr-2 mt-1">•</span>Current hostel: Shanti Niketan</span></p>
                        <p className="flex items-start"><span><span className="mr-2 mt-1">•</span>Booking: 01 Aug 2024 - 31 May 2025</span></p>
                        <p className="flex items-start"><span><span className="mr-2 mt-1">•</span>Roommate: Priya Sharma</span></p>
                        <p className="flex items-start font-medium text-foreground"><span><span className="mr-2 mt-1">•</span>Next Rent: ₹8,500 (Due: 01 Sep 2024)</span></p>
                        <Button variant="outline" size="sm" className="w-full"><Download className="mr-2" /> Download August Invoice</Button>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                        <PaymentDialog title="Pay Hostel Fee: ₹8,500" />
                        <Button variant="secondary" className="w-full">Contact Host</Button>
                    </CardFooter>
                </Card>

                 {/* My Mess Subscription Card */}
                 <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Utensils className="text-primary h-6 w-6"/> 
                            <span className="font-headline">My Mess Subscription</span>
                        </CardTitle>
                        <CardDescription>Manage your meal plan, view menus, and pay your bill.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-3 text-sm text-muted-foreground">
                        <p className="flex items-start"><span><span className="mr-2 mt-1">•</span>Current Plan: Standard Veg (Nagpur Tiffins)</span></p>
                        <p className="flex items-start"><span><span className="mr-2 mt-1">•</span>Next week's menu is available.</span></p>
                        <p className="flex items-start"><span><span className="mr-2 mt-1">•</span>Switch mess option unlocks in 20 days.</span></p>
                        <p className="flex items-start font-medium text-foreground"><span><span className="mr-2 mt-1">•</span>Next Bill: ₹3,500 (Due: 01 Sep 2024)</span></p>
                        <Button variant="outline" size="sm" className="w-full"><Download className="mr-2" /> Download August Invoice</Button>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                        <PaymentDialog title="Pay Mess Fee: ₹3,500" />
                        <MenuDialog />
                    </CardFooter>
                </Card>

                {dashboardFeatures.map((feature, index) => (
                    <Card key={index} className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <feature.icon className="text-primary h-6 w-6"/> 
                                <span className="font-headline">{feature.title}</span>
                            </CardTitle>
                            <CardDescription>{feature.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                            {feature.details.map((detail, i) => (
                                <p key={i} className="flex items-start">
                                    <span className="mr-2 mt-1">•</span>
                                    <span>{detail}</span>
                                </p>
                            ))}
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full">{feature.action}</Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}

    