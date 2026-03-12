"use client"

import * as React from "react"
import Link from "next/link"
import { Bird, Camera, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PhotosPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      {/* Fixed Top Header */}
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <button className="rounded-full px-6 py-2.5 font-bold text-xs hover:bg-muted border border-border transition-colors">
            Questions?
          </button>
          <Link href="/dashboard/owner">
            <button className="rounded-full px-6 py-2.5 font-bold text-xs hover:bg-muted border border-border transition-colors">
              Save & exit
            </button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center pt-24 pb-32 px-6 lg:px-12">
        <div className="max-w-[640px] w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 text-center">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-foreground">
              Add some photos of your student nest
            </h1>
            <p className="text-muted-foreground font-medium">
              You’ll need 5 photos to get started. You can add more or make changes later.
            </p>
          </div>

          <div className="aspect-[4/3] w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-6 group hover:border-foreground transition-all cursor-pointer bg-muted/5 active:scale-[0.99]">
            <div className="relative">
                <Camera className="h-16 w-16 text-muted-foreground group-hover:text-foreground transition-colors" strokeWidth={1.5} />
                <div className="absolute -top-2 -right-2 bg-foreground text-background rounded-full p-1 shadow-lg border-2 border-white">
                    <Plus className="h-4 w-4" />
                </div>
            </div>
            <Button variant="outline" className="border-foreground font-black h-12 px-8 rounded-xl hover:bg-muted text-foreground">
                Add photos
            </Button>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        {/* Progress Bar Segments - End of Step 2 */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/amenities" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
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
