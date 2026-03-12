
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function LocationPage() {
  const router = useRouter()
  const [address, setAddress] = React.useState({
    country: "india",
    flat: "",
    street: "",
    landmark: "",
    locality: "Bhawani Nagar",
    city: "Nagpur",
    state: "Maharashtra",
    pinCode: "440035"
  })

  const handleNext = () => {
    sessionStorage.setItem('pending_listing_address', JSON.stringify(address))
    router.push("/become-a-host/floor-plan")
  }

  const updateField = (field: keyof typeof address, value: string) => {
    setAddress(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      {/* Fixed Top Header */}
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="rounded-full px-6 font-bold text-xs hover:bg-muted border border-border">
            Questions?
          </Button>
          <Link href="/dashboard/owner">
            <Button variant="ghost" className="rounded-full px-6 font-bold text-xs hover:bg-muted border border-border">
              Save & exit
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center pt-32 pb-32 px-6 lg:px-12 overflow-y-auto">
        <div className="max-w-[640px] w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3 text-left">
            <h1 className="text-3xl font-black tracking-tight text-foreground">
              Confirm your property address
            </h1>
            <p className="text-muted-foreground font-medium">
              Your exact address is only shared with verified students after they’ve made a reservation.
            </p>
          </div>

          <div className="space-y-6">
            {/* Country Selector */}
            <div className="space-y-2">
              <div className="relative group">
                <Select value={address.country} onValueChange={(val) => updateField('country', val)}>
                  <SelectTrigger className="h-14 w-full px-4 rounded-xl border-border bg-white text-base font-medium shadow-sm hover:border-foreground transition-all">
                    <div className="flex flex-col items-start">
                        <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Country/region</span>
                        <SelectValue placeholder="Select country" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="india">India - IN</SelectItem>
                    <SelectItem value="usa">United States - US</SelectItem>
                    <SelectItem value="uk">United Kingdom - UK</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address Input Group */}
            <div className="border border-border rounded-xl overflow-hidden bg-white shadow-sm">
              <div className="border-b border-border">
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">Building, Floor, etc. (if applicable)</Label>
                  <Input 
                    value={address.flat}
                    onChange={(e) => updateField('flat', e.target.value)}
                    placeholder="" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent placeholder:text-muted-foreground/30"
                  />
                </div>
              </div>
              
              <div className="border-b border-border">
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">Street address</Label>
                  <Input 
                    value={address.street}
                    onChange={(e) => updateField('street', e.target.value)}
                    placeholder="Gaon" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent"
                  />
                </div>
              </div>

              <div className="border-b border-border">
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">Nearby landmark / College</Label>
                  <Input 
                    value={address.landmark}
                    onChange={(e) => updateField('landmark', e.target.value)}
                    placeholder="e.g. Near VNIT Gate" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent"
                  />
                </div>
              </div>

              <div className="border-b border-border">
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">District/locality</Label>
                  <Input 
                    value={address.locality}
                    onChange={(e) => updateField('locality', e.target.value)}
                    placeholder="Bhawani Nagar" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent"
                  />
                </div>
              </div>

              <div className="border-b border-border">
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">City/town</Label>
                  <Input 
                    value={address.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Nagpur" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent"
                  />
                </div>
              </div>

              <div className="border-b border-border">
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">State/union territory</Label>
                  <Input 
                    value={address.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    placeholder="Maharashtra" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent"
                  />
                </div>
              </div>

              <div>
                <div className="px-4 py-2.5 group hover:bg-muted/5 transition-colors">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1 block">PIN code</Label>
                  <Input 
                    value={address.pinCode}
                    onChange={(e) => updateField('pinCode', e.target.value)}
                    placeholder="440035" 
                    className="h-6 border-none p-0 focus-visible:ring-0 text-base font-medium bg-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/structure" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98]"
            >
              Next
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
