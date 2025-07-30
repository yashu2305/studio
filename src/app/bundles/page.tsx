"use client";

import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { BedDouble, Utensils, Box } from "lucide-react"

const BUNDLE_OPTIONS = {
    hostel: [
        { id: 'h1', name: 'Shanti Niketan Hostel', price: 8500 },
        { id: 'h2', name: 'Vidarbha PG', price: 12000 },
    ],
    mess: [
        { id: 'm1', name: "Nagpur Tiffins", price: 3500 },
        { id: 'm2', name: 'Saoji Express', price: 4200 },
    ],
    addons: [
        { id: 'a1', name: 'Basic Needs Kit (Bedding, Toiletries)', price: 1000 },
        { id: 'a2', name: 'Local Transport Pass', price: 500 },
    ],
}

export default function RelocationBundlesPage() {
    const [selectedHostel, setSelectedHostel] = React.useState<string | null>(null);
    const [selectedMess, setSelectedMess] = React.useState<string | null>(null);
    const [selectedAddons, setSelectedAddons] = React.useState<Set<string>>(new Set());
    const [totalPrice, setTotalPrice] = React.useState(0);

    React.useEffect(() => {
        let total = 0;
        if(selectedHostel) {
            total += BUNDLE_OPTIONS.hostel.find(h => h.id === selectedHostel)?.price || 0;
        }
        if(selectedMess) {
            total += BUNDLE_OPTIONS.mess.find(m => m.id === selectedMess)?.price || 0;
        }
        selectedAddons.forEach(addonId => {
            total += BUNDLE_OPTIONS.addons.find(a => a.id === addonId)?.price || 0;
        })
        setTotalPrice(total);
    }, [selectedHostel, selectedMess, selectedAddons]);

    const handleAddonToggle = (addonId: string) => {
        setSelectedAddons(prev => {
            const newSet = new Set(prev);
            if(newSet.has(addonId)) {
                newSet.delete(addonId);
            } else {
                newSet.add(addonId);
            }
            return newSet;
        })
    }
  
    return (
        <div className="w-full">
            <header className="bg-card border-b p-6 md:p-8">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">One-Click Relocation</h1>
                <p className="text-muted-foreground mt-2">Build your personalized relocation bundle with ease.</p>
            </header>

            <main className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Hostel Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><BedDouble className="text-primary"/> Select Your Hostel</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <RadioGroup value={selectedHostel ?? ""} onValueChange={setSelectedHostel}>
                                {BUNDLE_OPTIONS.hostel.map(hostel => (
                                    <div key={hostel.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div>
                                            <Label htmlFor={`hostel-${hostel.id}`} className="font-semibold">{hostel.name}</Label>
                                            <p className="text-sm text-muted-foreground">₹{hostel.price}/month</p>
                                        </div>
                                        <RadioGroupItem value={hostel.id} id={`hostel-${hostel.id}`} />
                                    </div>
                                ))}
                             </RadioGroup>
                        </CardContent>
                    </Card>

                    {/* Mess Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><Utensils className="text-primary"/> Choose Your Mess Service</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <RadioGroup value={selectedMess ?? ""} onValueChange={setSelectedMess}>
                                {BUNDLE_OPTIONS.mess.map(mess => (
                                    <div key={mess.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div>
                                            <Label htmlFor={`mess-${mess.id}`} className="font-semibold">{mess.name}</Label>
                                            <p className="text-sm text-muted-foreground">₹{mess.price}/month</p>
                                        </div>
                                        <RadioGroupItem value={mess.id} id={`mess-${mess.id}`} />
                                    </div>
                                ))}
                            </RadioGroup>
                        </CardContent>
                    </Card>

                    {/* Add-ons */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><Box className="text-primary"/> Optional Add-ons</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {BUNDLE_OPTIONS.addons.map(addon => (
                                <div key={addon.id} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div>
                                        <Label htmlFor={addon.id} className="font-semibold">{addon.name}</Label>
                                        <p className="text-sm text-muted-foreground">+₹{addon.price}</p>
                                    </div>
                                    <Checkbox id={addon.id} checked={selectedAddons.has(addon.id)} onCheckedChange={() => handleAddonToggle(addon.id)} />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
                
                {/* Summary Card */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-20">
                        <CardHeader>
                            <CardTitle className="font-headline">Your Relocation Bundle</CardTitle>
                            <CardDescription>Review your selections below.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2 text-sm">
                                <h4 className="font-semibold">Selected Items:</h4>
                                {!selectedHostel && !selectedMess && selectedAddons.size === 0 && <p className="text-muted-foreground">No items selected yet.</p>}
                                {selectedHostel && <p className="flex justify-between"><span>Hostel:</span> <span>{BUNDLE_OPTIONS.hostel.find(h => h.id === selectedHostel)?.name}</span></p>}
                                {selectedMess && <p className="flex justify-between"><span>Mess:</span> <span>{BUNDLE_OPTIONS.mess.find(m => m.id === selectedMess)?.name}</span></p>}
                                {Array.from(selectedAddons).map(id => (
                                    <p key={id} className="flex justify-between"><span>Add-on:</span> <span>{BUNDLE_OPTIONS.addons.find(a => a.id === id)?.name}</span></p>
                                ))}
                            </div>
                            <Separator />
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-semibold">Total Monthly Cost:</span>
                                <span className="text-2xl font-bold font-headline text-primary">₹{totalPrice}</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" disabled={totalPrice === 0}>Proceed to Checkout</Button>
                        </CardFooter>
                    </Card>
                </div>
            </main>
        </div>
    )
}
