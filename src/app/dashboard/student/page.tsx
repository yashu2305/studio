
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
    BookOpen,
    ClipboardList,
    Building,
    ExternalLink,
    ShieldCheck,
    HelpCircle,
    Loader2,
    Clock,
    CheckCircle2,
    XCircle,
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
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
  } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where, orderBy, limit } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { Booking } from "@/lib/types"
import { Badge } from "@/components/ui/badge";

const dashboardFeatures = [
    {
        id: 'recommendations',
        title: "Smart Recommendations",
        description: "AI-powered suggestions to improve your stay.",
        icon: Sparkles,
        dialogContent: {
            title: "AI-Powered Suggestions",
            description: "Our AI has analyzed your profile and local data to provide these recommendations.",
            details: [
                "Based on your meal ratings, 'Saoji Express' offers similar cuisine and is highly rated by other VNIT students.",
                "Priya Sharma and Rohan Patel are looking for a roommate in your area and share your cleanliness and study habits.",
                "Many students who like Shanti Niketan also favor 'Orange City Living' for its larger rooms. It's only 1km away."
            ],
        },
        action: "Explore Suggestions"
    },
    {
        id: 'roommate',
        title: "Roommate Compatibility",
        description: "Check your compatibility score and connect with your roommate.",
        icon: Users,
        dialogContent: {
            title: "Your Roommate Match: Priya Sharma",
            description: "You have a high compatibility score based on your questionnaire.",
            details: [
                "Shared Interests: Reading, Gaming, Night Owl schedule.",
                "Lifestyle Match: Both prefer a quiet and clean environment.",
                "College: You are both attending VNIT.",
                "You can message Priya to coordinate move-in details."
            ],
        },
        action: "Message Priya"
    },
    {
        id: 'analytics',
        title: "Area Analytics",
        description: "Get insights about your locality's safety, student density, and services.",
        icon: BarChart2,
        action: "View Full Report"
    },
    {
        id: 'community',
        title: "Peer Community",
        description: "Connect with peers, join forums, and get local help.",
        icon: MessageCircle,
        action: "Join Community"
    },
    {
        id: 'docs',
        title: "My Docs",
        description: "Upload and manage your important documents securely.",
        icon: FileText,
        action: "Manage Documents"
    },
    {
        id: 'alerts',
        title: "Alerts & Reminders",
        description: "Stay on top of important dates and tasks.",
        icon: Bell,
        dialogContent: {
            title: "Your Alerts",
            description: "All your important notifications and reminders are listed here.",
            details: [
                "CRITICAL: Rent payment of ₹8,500 is due in 5 days.",
                "REMINDER: Your mess plan with Nagpur Tiffins expires on Aug 31st. Renew now to avoid interruption.",
                "INFO: Your college orientation for VNIT starts in 3 days! Check the college portal for the schedule."
            ],
        },
        action: "View All Alerts"
    },
];

function PaymentDialog({ title, amount }: { title: string, amount: number }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full"><CreditCard className="mr-2"/>Pay ₹{amount}</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>
                    Use your favorite payment app to scan the QR code and complete the payment.
                </DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-4">
                    <Image 
                        src={placeholderImages.qrCode.src} 
                        width={placeholderImages.qrCode.width} 
                        height={placeholderImages.qrCode.height} 
                        alt={placeholderImages.qrCode.alt} 
                        data-ai-hint="white background"
                    />
                </div>
                <p className="text-center text-sm text-muted-foreground">Waiting for payment confirmation...</p>
            </DialogContent>
        </Dialog>
    )
}

function MenuDialog() {
    const demoMenu = {
        Monday: { Lunch: "Rajma Chawal, Salad", Dinner: "Paneer Butter Masala, Roti" },
        Tuesday: { Lunch: "Kadhi Pakoda, Rice", Dinner: "Aloo Gobi, Roti" },
        Wednesday: { Lunch: "Chole Bhature", Dinner: "Mix Veg, Roti" },
        Thursday: { Lunch: "Veg Pulao, Raita", Dinner: "Dal Makhani, Roti" },
        Friday: { Lunch: "Sambhar, Rice, Papad", Dinner: "Bhindi Masala, Roti" },
        Saturday: { Lunch: "Aloo Paratha, Curd", Dinner: "Veg Biryani, Raita" },
        Sunday: { Lunch: "Special Thali", Dinner: "Pasta, Garlic Bread" },
    }
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="secondary" className="w-full">View Weekly Menu</Button>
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

function FeatureDialog({ feature, actionButton }: { feature: any, actionButton: React.ReactNode }) {
    if (!feature.dialogContent) return <Button className="w-full">{feature.action}</Button>;

    return (
        <Dialog>
            <DialogTrigger asChild>
                {actionButton}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><feature.icon className="text-primary"/> {feature.dialogContent.title}</DialogTitle>
                    <DialogDescription>{feature.dialogContent.description}</DialogDescription>
                </DialogHeader>
                <div className="space-y-2 text-sm text-muted-foreground pt-4">
                    {feature.dialogContent.details.map((detail: string, i: number) => (
                        <p key={i} className="flex items-start">
                            <span className="mr-2 mt-1">•</span>
                            <span>{detail}</span>
                        </p>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}

const chartData = [
    { service: 'Stationery', distance: 0.2, label: '0.2km' },
    { service: 'Chemist', distance: 0.3, label: '0.3km' },
    { service: 'Xerox', distance: 0.4, label: '0.4km' },
    { service: 'Gym', distance: 0.8, label: '0.8km' },
    { service: 'SIM Vendor', distance: 1.1, label: '1.1km' },
  ]
const chartConfig = {
    distance: {
        label: "Distance (km)",
        color: "hsl(var(--primary))",
    },
    service: {
        label: "Service",
    }
}

function getFeatureComponent(feature: any) {
    const actionButton = <Button className="w-full">{feature.action}</Button>;
    switch (feature.id) {
        default:
            return <FeatureDialog feature={feature} actionButton={actionButton} />;
    }
}

export default function StudentDashboardPage() {
    const { user } = useUser();
    const db = useFirestore();

    const bookingQuery = useMemoFirebase(() => {
        if (!db || !user) return null;
        return query(
            collection(db, "bookings"),
            where("studentUid", "==", user.uid),
            orderBy("createdAt", "desc"),
            limit(1)
        );
    }, [db, user]);

    const { data: latestBookings, loading } = useCollection<Booking>(bookingQuery);
    const booking = latestBookings?.[0];

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'confirmed': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
            case 'rejected': return <XCircle className="h-5 w-5 text-destructive" />;
            default: return <Clock className="h-5 w-5 text-yellow-500" />;
        }
    };

    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Student Dashboard</h1>
                <p className="text-muted-foreground mt-2">Welcome back! Here's everything you need for a seamless student life.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                 {/* Real-time Accommodation Status */}
                 <Card className="flex flex-col border-primary/20 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Home className="text-primary h-6 w-6"/> 
                            <span className="font-headline">Accommodation Status</span>
                        </CardTitle>
                        <CardDescription>Your latest booking request and its status.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        {loading ? (
                            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                        ) : booking ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        {getStatusIcon(booking.status)}
                                        <span className="font-semibold capitalize">{booking.status}</span>
                                    </div>
                                    <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                        {booking.status === 'confirmed' ? 'Active' : 'Under Review'}
                                    </Badge>
                                </div>
                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <p className="flex justify-between"><span>Hostel:</span> <b className="text-foreground">{booking.hostelName}</b></p>
                                    <p className="flex justify-between"><span>Move-in:</span> <b className="text-foreground">{booking.moveInDate || 'TBD'}</b></p>
                                    <p className="flex justify-between"><span>Duration:</span> <b className="text-foreground">{booking.duration}</b></p>
                                </div>
                                <Separator/>
                                <div>
                                     <p className="text-sm text-muted-foreground">Monthly Rent</p>
                                     <p className="text-2xl font-bold font-headline text-primary">₹{booking.price.toLocaleString()}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-sm text-muted-foreground mb-4">No active bookings found.</p>
                                <Button asChild variant="outline" size="sm">
                                    <a href="/hostel-search">Search Hostels</a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                    {booking?.status === 'confirmed' && (
                        <CardFooter className="flex flex-col gap-2">
                            <PaymentDialog title="Pay Hostel Fee" amount={booking.price} />
                            <Button variant="secondary" className="w-full">Download Invoice</Button>
                        </CardFooter>
                    )}
                </Card>

                 {/* My Mess Subscription Card */}
                 <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Utensils className="text-primary h-6 w-6"/> 
                            <span className="font-headline">My Mess Plan</span>
                        </CardTitle>
                        <CardDescription>Manage your meal plan and view menus.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-2 text-sm text-muted-foreground">
                             <p><b>Provider:</b> Nagpur Tiffins</p>
                             <p><b>Plan:</b> Standard Veg Thali</p>
                             <p><b>Valid Until:</b> 31 Aug 2024</p>
                        </div>
                         <Separator/>
                        <div>
                             <p className="text-sm text-muted-foreground">Next Bill Due: 01 Sep 2024</p>
                             <p className="text-2xl font-bold font-headline">₹3,500</p>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                        <PaymentDialog title="Pay Mess Fee" amount={3500} />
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
                            {('dialogContent' in feature && feature.dialogContent.details ? feature.dialogContent.details : [
                                "Detailed view available.",
                                "Click below to explore."
                            ]).slice(0, 2).map((detail: string, i: number) => (
                                <p key={i} className="flex items-start">
                                    <span className="mr-2 mt-1">•</span>
                                    <span>{detail.split(':')[0]}</span>
                                </p>
                            ))}
                        </CardContent>
                        <CardFooter>
                           {getFeatureComponent(feature)}
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
