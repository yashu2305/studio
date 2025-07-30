import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BedDouble, BarChart2, MessageSquare, DollarSign } from "lucide-react";

export default function OwnerDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary mb-6">Hostel Owner Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BedDouble className="text-primary"/> My Listings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Manage your hostel properties.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BarChart2 className="text-primary"/> Occupancy Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>View analytics and performance.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><MessageSquare className="text-primary"/> Inquiries</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Respond to student messages.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><DollarSign className="text-primary"/> Earnings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Track your revenue and payouts.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
