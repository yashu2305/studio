
"use client"

import * as React from "react"
import Link from "next/link"
import { Bird, Home, Building, Users, User, Utensils, Package, Bed, LayoutDashboard, DoorOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const structures = [
  { id: "boys-hostel", label: "Boys Hostel", icon: Building },
  { id: "girls-hostel", label: "Girls Hostel", icon: Building },
  { id: "coed-hostel", label: "Co-ed Hostel", icon: Building },
  { id: "single-pg", label: "Single Room PG", icon: User },
  { id: "shared-pg", label: "Shared Room PG", icon: Users },
  { id: "student-apartment", label: "Student Flat", icon: Home },
  { id: "coliving", label: "Co-living Space", icon: LayoutDashboard },
  { id: "mess-service", label: "Mess Service", icon: Utensils },
  { id: "tiffin-center", label: "Tiffin Center", icon: Package },
  { id: "homestay", label: "Student Homestay", icon: Bed },
  { id: "guest-house", label: "Guest House", icon: DoorOpen },
]

export default function StructurePage() {
  const [selected, setSelected] = React.useState<string | null>(null)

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
      <main className="flex-grow pt-32 pb-32 px-6 lg:px-12">
        <div className="max-w-[640px] mx-auto space-y-8">
          <h1 className="text-3xl font-bold text-center tracking-tight text-foreground">
            Which of these best describes your place?
          </h1>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {structures.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelected(item.id)}
                className={cn(
                  "flex flex-col items-start p-4 border rounded-xl transition-all duration-200 text-left hover:border-foreground group active:scale-[0.98]",
                  selected === item.id 
                    ? "border-foreground bg-muted/5 ring-1 ring-foreground" 
                    : "border-border"
                )}
              >
                <item.icon className={cn(
                  "h-8 w-8 mb-4 transition-colors",
                  selected === item.id ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                )} />
                <span className="font-bold text-sm leading-tight">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t">
        {/* Progress Bar Segments */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full opacity-30" />
          <div className="bg-muted rounded-full h-full" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/about-your-place" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Link href="/become-a-host/location">
              <Button 
                disabled={!selected}
                className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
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
