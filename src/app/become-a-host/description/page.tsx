
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { 
  Bird, 
  Wind, 
  ShieldCheck, 
  MapPin, 
  Sparkles, 
  Users, 
  Maximize 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const highlights = [
  { id: "peaceful", label: "Peaceful", icon: Wind },
  { id: "safe", label: "Safe", icon: ShieldCheck },
  { id: "central", label: "Near College", icon: MapPin },
  { id: "modern", label: "Modern", icon: Sparkles },
  { id: "social", label: "Social", icon: Users },
  { id: "spacious", label: "Spacious", icon: Maximize },
]

export default function DescriptionPage() {
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const router = useRouter()

  const toggleHighlight = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (next.size < 2) {
          next.add(id)
        }
      }
      return next
    })
  }

  const handleNext = () => {
    const selectedLabels = highlights
      .filter(h => selected.has(h.id))
      .map(h => h.label)
    
    sessionStorage.setItem('pending_listing_highlights', JSON.stringify(selectedLabels))
    router.push("/become-a-host/payment-setup")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body text-foreground">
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
      <main className="flex-grow flex flex-col items-center justify-center pt-32 pb-40 px-6 lg:px-12 overflow-y-auto">
        <div className="max-w-[640px] w-full space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 text-center">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight leading-[1.1]">
              Next, let's describe your student nest
            </h1>
            <p className="text-muted-foreground font-medium">
              Choose up to 2 highlights. We'll use these to get your description started.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {highlights.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleHighlight(item.id)}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 border rounded-full transition-all duration-200 hover:border-foreground active:scale-[0.98]",
                  selected.has(item.id) 
                    ? "border-foreground bg-muted/5 ring-1 ring-foreground text-foreground" 
                    : "border-border text-muted-foreground"
                )}
              >
                <item.icon className={cn(
                  "h-5 w-5",
                  selected.has(item.id) ? "text-foreground" : "text-muted-foreground"
                )} />
                <span className={cn(
                  "font-bold text-sm",
                  selected.has(item.id) ? "text-foreground" : "text-muted-foreground"
                )}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        {/* Progress Bar - Step 2 */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/title" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98] min-w-[140px]"
            >
              Next
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
