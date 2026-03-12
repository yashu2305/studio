"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Bird } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AboutYourPlacePage() {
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
      <main className="flex-grow flex items-center justify-center pt-24 pb-32 px-6 lg:px-12">
        <div className="container max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          
          {/* Left Column: Content */}
          <div className="space-y-6">
            <span className="text-base font-bold text-foreground">Step 1</span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground tracking-tight leading-[1.1]">
              Tell us about your place
            </h1>
            <p className="text-lg text-muted-foreground font-medium leading-relaxed max-w-md">
              In this step, we'll ask you which type of property you have and if guests will book the entire place or just a room. Then let us know the location and how many guests can stay.
            </p>
          </div>

          {/* Right Column: Isometric Illustration */}
          <div className="relative aspect-video lg:aspect-square w-full">
            <Image 
              src="https://placehold.co/800x800/f8fafc/cbd5e1?text=Isometric+Room" 
              alt="Isometric Room" 
              fill 
              className="object-contain"
              data-ai-hint="isometric room"
            />
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer with Progress Navigation */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50">
        {/* Progress Bar Segments */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full" />
          <div className="bg-muted rounded-full h-full" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Link href="/become-a-host/structure">
              <Button className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98]">
                Next
              </Button>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
