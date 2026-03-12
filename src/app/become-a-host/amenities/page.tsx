"use client"

import * as React from "react"
import Link from "next/link"
import { 
  Bird, 
  Wifi, 
  Utensils, 
  WashingMachine, 
  Snowflake, 
  BookOpen, 
  Dumbbell, 
  ShieldCheck, 
  Zap, 
  Sofa, 
  Camera, 
  UserCheck, 
  Ambulance, 
  Flame,
  Laptop
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const favorites = [
  { id: "wifi", label: "High-speed Wi-Fi", icon: Wifi },
  { id: "study", label: "Dedicated study desk", icon: Laptop },
  { id: "mess", label: "Mess / Kitchen access", icon: Utensils },
  { id: "laundry", label: "Washing machine", icon: WashingMachine },
  { id: "ac", label: "Air conditioning", icon: Snowflake },
  { id: "backup", label: "Power backup (Generator)", icon: Zap },
]

const standouts = [
  { id: "library", label: "Library / Reading room", icon: BookOpen },
  { id: "gym", label: "Gym / Fitness zone", icon: Dumbbell },
  { id: "common", label: "Common chill room", icon: Sofa },
  { id: "locker", label: "Individual lockers", icon: ShieldCheck },
]

const safety = [
  { id: "cctv", label: "24/7 CCTV security", icon: Camera },
  { id: "guard", label: "Security guard", icon: UserCheck },
  { id: "firstaid", label: "First aid kit", icon: Ambulance },
  { id: "fire", label: "Fire extinguisher", icon: Flame },
]

export default function AmenitiesPage() {
  const [selected, setSelected] = React.useState<Set<string>>(new Set())

  const toggleAmenity = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const AmenityButton = ({ item }: { item: typeof favorites[0] }) => (
    <button
      onClick={() => toggleAmenity(item.id)}
      className={cn(
        "flex flex-col items-start p-6 border rounded-xl transition-all duration-200 text-left hover:border-foreground group active:scale-[0.98]",
        selected.has(item.id) 
          ? "border-foreground bg-muted/5 ring-1 ring-foreground" 
          : "border-border"
      )}
    >
      <item.icon className={cn(
        "h-8 w-8 mb-4 transition-colors",
        selected.has(item.id) ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
      )} />
      <span className="font-bold text-sm leading-tight">{item.label}</span>
    </button>
  )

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
      <main className="flex-grow pt-32 pb-40 px-6 lg:px-12 overflow-y-auto">
        <div className="max-w-[640px] mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-foreground">
              Tell students what your place has to offer
            </h1>
            <p className="text-muted-foreground font-medium">
              You can add more amenities after you publish your listing.
            </p>
          </div>

          <section className="space-y-6">
            <h2 className="text-lg font-bold text-foreground">What about these student favorites?</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {favorites.map((item) => <AmenityButton key={item.id} item={item} />)}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-lg font-bold text-foreground">Do you have any standout features?</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {standouts.map((item) => <AmenityButton key={item.id} item={item} />)}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-lg font-bold text-foreground">Do you have any of these safety items?</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {safety.map((item) => <AmenityButton key={item.id} item={item} />)}
            </div>
          </section>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        {/* Progress Bar Segments - Middle of Step 2 */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full opacity-30" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/floor-plan" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Link href="/become-a-host/photos">
              <Button 
                className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98]"
              >
                Next
              </Button>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
