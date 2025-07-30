import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, Utensils, Users, Heart } from "lucide-react";

export default function StudentDashboardPage() {
    return (
        <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary mb-6">Student Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Home className="text-primary"/> My Bookings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>View your active and past hostel bookings.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Utensils className="text-primary"/> Mess Subscriptions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Manage your current mess plan.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users className="text-primary"/> Roommate Profile</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Update your roommate preferences.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Heart className="text-primary"/> Favorites</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Access your saved hostels and messes.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
