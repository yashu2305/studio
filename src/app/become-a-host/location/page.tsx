
"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Bird, MapPin, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function LocationPage() {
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
      <main className="flex-grow flex flex-col items-center pt-32 pb-32 px-6 lg:px-12">
        <div className="max-w-[640px] w-full space-y-8 text-center sm:text-left">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Where’s your place located?
            </h1>
            <p className="text-muted-foreground font-medium">
              Your address is only shared with guests after they’ve made a reservation.
            </p>
          </div>

          {/* Map Area */}
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-muted border border-border group">
            {/* Mock Map Image - Standard Airbnb Gray/Green Palette */}
            <div className="absolute inset-0 bg-[#e5e3df]">
                <Image 
                    src="https://placehold.co/1200x900/e5e3df/a3a3a3?text=Map+Interface" 
                    alt="Map" 
                    fill 
                    className="object-cover opacity-50"
                />
                {/* Visual Markers */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="relative h-12 w-12 flex items-center justify-center">
                        <div className="absolute inset-0 bg-foreground/10 rounded-full animate-ping" />
                        <div className="h-4 w-4 bg-foreground rounded-full border-4 border-white shadow-xl relative z-10" />
                    </div>
                </div>
            </div>

            {/* Address Search Overlay */}
            <div className="absolute top-6 left-6 right-6">
                <div className="relative group/search">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-foreground">
                        <MapPin className="h-5 w-5" />
                    </div>
                    <Input 
                        placeholder="Enter your address" 
                        className="h-14 w-full pl-14 pr-6 rounded-full border-none shadow-2xl bg-white text-base font-medium focus-visible:ring-2 focus-visible:ring-foreground transition-all"
                    />
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-6 left-6">
                <button className="bg-white p-3 rounded-xl shadow-lg border border-border/50 hover:bg-muted transition-colors">
                    <Image src="https://placehold.co/24x24?text=G" alt="Google" width={24} height={24} className="grayscale" />
                </button>
            </div>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t">
        {/* Progress Bar Segments */}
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
