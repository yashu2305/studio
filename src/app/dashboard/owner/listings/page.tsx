import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building } from "lucide-react";

export default function OwnerListingsPage() {
    return (
        <div className="p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">My Listings</h1>
                <p className="text-muted-foreground mt-2">Manage your hostel properties.</p>
            </header>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Building /> My Listings</CardTitle>
                    <CardDescription>
                        This is a placeholder for the listings management page.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )
}
