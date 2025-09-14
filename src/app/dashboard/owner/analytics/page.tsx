
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DollarSign, TrendingUp, Users, BedDouble, ArrowUp } from "lucide-react"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, AreaChart, Area } from "recharts"

const chartData = [
  { month: "Jan", revenue: 186000 },
  { month: "Feb", revenue: 205000 },
  { month: "Mar", revenue: 237000 },
  { month: "Apr", revenue: 275000 },
  { month: "May", revenue: 290000 },
  { month_full: "June", revenue: 320000 },
]

const propertyData = [
    { name: "Vidarbha PG", revenue: 92000, occupancy: 92, bookings: 11 },
    { name: "Sadar Scholars Den", revenue: 64000, occupancy: 85, bookings: 8 },
    { name: "Orange City Living", revenue: 120000, occupancy: 100, bookings: 10 },
    { name: "Lakeview Accommodations", revenue: 75000, occupancy: 75, bookings: 9 },
]


const chartConfig = {
    revenue: {
      label: "Revenue (₹)",
      color: "hsl(var(--primary))",
    },
}

export default function OwnerAnalyticsPage() {
    return (
        <div className="p-6 md:p-8">
             <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Analytics Dashboard</h1>
                <p className="text-muted-foreground mt-2">In-depth performance insights for your properties.</p>
            </header>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                        Total Revenue (YTD)
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹1,252,000</div>
                        <p className="text-xs text-muted-foreground">
                        +20.1% from last year
                        </p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                        Average Occupancy
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">88.5%</div>
                        <p className="text-xs text-muted-foreground">
                        +2.5% from last month
                        </p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New Bookings (30d)</CardTitle>
                        <BedDouble className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+38</div>
                        <p className="text-xs text-muted-foreground">
                        +12% from last month
                        </p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                        Occupancy Trend
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="flex items-center gap-2">
                        <div className="text-2xl font-bold flex items-center text-green-600">
                          <ArrowUp className="h-5 w-5 mr-1"/> 2.5%
                        </div>
                        <p className="text-xs text-muted-foreground">
                         in the last 30 days
                        </p>
                    </CardContent>
                </Card>
            </div>
            
            <div className="grid gap-8 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Revenue Over Time</CardTitle>
                        <CardDescription>
                            Your monthly revenue for the last 6 months.
                        </CardDescription>
                    </CardHeader>
                     <CardContent className="pl-2">
                        <ChartContainer config={chartConfig} className="w-full h-[300px]">
                            <AreaChart
                            accessibilityLayer
                            data={chartData}
                            margin={{
                                left: 12,
                                right: 12,
                            }}
                            >
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                            />
                            <YAxis
                                tickFormatter={(value) => `₹${Number(value) / 1000}k`}
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                            />
                            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                            <Area
                                dataKey="revenue"
                                type="natural"
                                fill="var(--color-revenue)"
                                fillOpacity={0.4}
                                stroke="var(--color-revenue)"
                                stackId="a"
                            />
                            </AreaChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                 <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Performance by Property</CardTitle>
                        <CardDescription>Revenue and occupancy for each listing.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Property</TableHead>
                                <TableHead className="text-right">Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {propertyData.map((prop) => (
                                <TableRow key={prop.name}>
                                    <TableCell>
                                    <div className="font-medium">{prop.name}</div>
                                    <div className="text-sm text-muted-foreground">
                                        {prop.occupancy}% Occupancy
                                    </div>
                                    </TableCell>
                                    <TableCell className="text-right">₹{prop.revenue.toLocaleString()}</TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

            </div>
        </div>
    )
}
