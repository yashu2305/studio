"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
    Home, 
    Utensils, 
    Users, 
    Heart,
    FileText,
    Bell,
    Banknote,
    MessageCircle,
    BarChart2,
    Shield,
    Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";

const dashboardFeatures = [
    {
        title: "My Accommodation",
        description: "View your current booking, rent details, and roommate info.",
        icon: Home,
        details: [
            "Current hostel: Shanti Niketan",
            "Booking: 01 Aug 2024 - 31 May 2025",
            "Package: Mess & Wi-Fi included",
            "Next Rent Due: 01 Sep 2024"
        ],
        action: "Contact Host"
    },
    {
        title: "My Mess Subscription",
        description: "Manage your meal plan, view menus, and rate your food.",
        icon: Utensils,
        details: [
            "Plan: Standard Veg",
            "Next week's menu available",
            "Switch mess option unlocks in 20 days"
        ],
        action: "View Menu"
    },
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
    {
        title: "Financial Summary",
        description: "Track your monthly spending on accommodation and food.",
        icon: Banknote,
        details: [
            "August Spending: ₹12,000",
            "Hostel: ₹8,500 | Mess: ₹3,500",
            "Download August invoice"
        ],
        action: "See Full Breakdown"
    }
];

export default function StudentDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary mb-2">Student Dashboard</h1>
            <p className="text-muted-foreground mb-8">Welcome back! Here's everything you need for a seamless student life.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                        <CardContent>
                            <Button className="w-full">{feature.action}</Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
