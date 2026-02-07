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
    {
        id: 'safety',
        title: "Safety & Support",
        description: "Access emergency contacts and report issues.",
        icon: ShieldCheck,
        action: "Get Help"
    },
    {
        id: 'faq',
        title: "Help & FAQ",
        description: "Find answers to common questions about the platform.",
        icon: HelpCircle,
        action: "Visit Help Center"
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

function DocumentDialog() {
    const documents = [
        { name: "Hostel Agreement", icon: Building },
        { name: "Student ID Card", icon: BookOpen },
        { name: "Mess Invoice - August", icon: ClipboardList },
    ];
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full">Manage Documents</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><FileText className="text-primary"/> My Documents</DialogTitle>
                    <DialogDescription>Access and download your important documents securely.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 pt-4">
                    {documents.map(doc => (
                        <div key={doc.name} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                                <doc.icon className="h-5 w-5 text-muted-foreground" />
                                <span className="font-medium">{doc.name}</span>
                            </div>
                            <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4"/> Download</Button>
                        </div>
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

function AnalyticsDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full">View Full Report</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><BarChart2 className="text-primary"/> Area Analytics: Dharampeth</DialogTitle>
                    <DialogDescription>In-depth insights about your current locality.</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Key Stats</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <p><b>Safety Index:</b> 4.2/5 (Safe for students)</p>
                            <p><b>Student Density:</b> 62% of VNIT students live here.</p>
                            <p><b>Recent Alerts:</b> 2 minor theft reports in the last 30 days.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Nearby Services</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                                <BarChart accessibilityLayer data={chartData} layout="vertical" margin={{ left: 10 }}>
                                    <CartesianGrid horizontal={false} />
                                    <XAxis type="number" dataKey="distance" hide/>
                                    <YAxis type="category" dataKey="service" hide/>
                                    <Bar dataKey="distance" layout="vertical" radius={5} barSize={20} />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel indicator="line" nameKey="service" />} />
                                </BarChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function CommunityDialog() {
    const channels = ["#new-in-town", "#rental-scams-alert", "#second-hand-books", "#vnit-general"];
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full">Join Community</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><MessageCircle className="text-primary"/> VNIT Student Community</DialogTitle>
                    <DialogDescription>Connect with peers, ask questions, and stay updated.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 pt-4">
                    <p className="text-sm font-semibold">Popular Channels:</p>
                    {channels.map(channel => (
                         <div key={channel} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <span className="font-mono text-sm">{channel}</span>
                            <Button variant="secondary" size="sm">Join <ExternalLink className="ml-2 h-4 w-4"/></Button>
                         </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}

function SafetyDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button className="w-full">Get Help</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><ShieldCheck className="text-primary"/> Safety & Support</DialogTitle>
                    <DialogDescription>Quick access to emergency contacts and support channels.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 pt-4">
                    <Button variant="destructive" className="w-full">Emergency SOS</Button>
                    <Button variant="outline" className="w-full">Contact Hostel Warden</Button>
                    <Button variant="outline" className="w-full">Report a Maintenance Issue</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
function FaqDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild><Button className="w-full">Visit Help Center</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><HelpCircle className="text-primary"/> Help & FAQ</DialogTitle>
                    <DialogDescription>Find answers to common questions.</DialogDescription>
                </DialogHeader>
                 <div className="py-4 text-muted-foreground">This is a placeholder for the Help & FAQ feature.</div>
            </DialogContent>
        </Dialog>
    );
}


function getFeatureComponent(feature: any) {
    const actionButton = <Button className="w-full">{feature.action}</Button>;
    switch (feature.id) {
        case 'docs':
            return <DocumentDialog />;
        case 'analytics':
            return <AnalyticsDialog />;
        case 'community':
            return <CommunityDialog />;
        case 'safety':
            return <SafetyDialog />;
        case 'faq':
            return <FaqDialog />;
        default:
            return <FeatureDialog feature={feature} actionButton={actionButton} />;
    }
}


export default function StudentDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Student Dashboard</h1>
                <p className="text-muted-foreground mt-2">Welcome back! Here's everything you need for a seamless student life.</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                 {/* My Accommodation Card */}
                 <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Home className="text-primary h-6 w-6"/> 
                            <span className="font-headline">My Accommodation</span>
                        </CardTitle>
                        <CardDescription>Your booking, rent details, and host contact.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-2 text-sm text-muted-foreground">
                            <p><b>Hostel:</b> Shanti Niketan</p>
                            <p><b>Booking:</b> 01 Aug 2024 - 31 May 2025</p>
                            <p><b>Roommate:</b> Priya Sharma</p>
                        </div>
                        <Separator/>
                        <div>
                             <p className="text-sm text-muted-foreground">Next Rent Due: 01 Sep 2024</p>
                             <p className="text-2xl font-bold font-headline">₹8,500</p>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                        <PaymentDialog title="Pay Hostel Fee" amount={8500} />
                        <Button variant="secondary" className="w-full">Download Invoice</Button>
                    </CardFooter>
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