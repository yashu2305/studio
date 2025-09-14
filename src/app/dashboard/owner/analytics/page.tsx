import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart2 } from "lucide-react";

export default function OwnerAnalyticsPage() {
    return (
        <div className="p-6 md:p-8">
             <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Analytics</h1>
                <p className="text-muted-foreground mt-2">View performance insights for your properties.</p>
            </header>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><BarChart2 /> Analytics</CardTitle>
                    <CardDescription>
                        This is a placeholder for the analytics page.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )
}
