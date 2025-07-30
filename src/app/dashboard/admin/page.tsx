import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building, Flag, BarChartBig } from "lucide-react";

export default function AdminDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary mb-6">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users className="text-primary"/> Manage Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>View and manage all users.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Building className="text-primary"/> Manage Listings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Oversee all hostel and mess listings.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Flag className="text-primary"/> Reported Issues</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Address user-reported problems.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BarChartBig className="text-primary"/> Site Analytics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>View overall platform statistics.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
