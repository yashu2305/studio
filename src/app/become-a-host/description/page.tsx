
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export default function DescriptionPage() {
  const [description, setDescription] = React.useState("")
  const router = useRouter()

  const MAX_LENGTH = 500

  React.useEffect(() => {
    const saved = sessionStorage.getItem('pending_listing_description')
    if (saved) setDescription(saved)
  }, [])

  const handleNext = () => {
    if (!description.trim()) return
    sessionStorage.setItem('pending_listing_description', description.trim())
    router.push("/become-a-host/finish-up")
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
        <div className="max-w-[640px] w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight leading-[1.1]">
              Next, let's describe your student nest
            </h1>
            <p className="text-muted-foreground font-medium">
              Share what makes your place special for students.
            </p>
          </div>

          <div className="space-y-2">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, MAX_LENGTH))}
              className="min-h-[240px] text-xl font-medium p-6 rounded-2xl border-2 border-border focus-visible:ring-0 focus-visible:border-foreground resize-none leading-relaxed shadow-none transition-colors"
              placeholder="e.g. Located right next to VNIT, this quiet and safe hostel features high-speed internet and a dedicated study hall..."
            />
            <div className="flex justify-between items-center mt-2 px-1">
                <span className="text-xs font-black text-muted-foreground tracking-tighter">
                    {description.length}/{MAX_LENGTH}
                </span>
            </div>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        {/* Progress Bar Segments - Final state of Step 2 */}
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
              disabled={!description.trim()}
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
