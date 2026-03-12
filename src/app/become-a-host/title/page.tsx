"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"

export default function TitlePage() {
  const [title, setTitle] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)
  const { user } = useUser()
  const db = useFirestore()
  const { toast } = useToast()
  const router = useRouter()

  const MAX_LENGTH = 50

  const handleNext = async () => {
    if (!user || !db || !title.trim()) return

    setIsSaving(true)
    try {
      const photoUrls = JSON.parse(sessionStorage.getItem('pending_listing_photos') || '[]')
      
      const hostelData = {
        name: title.trim(),
        ownerUid: user.uid,
        city: "Nagpur", // Defaults for demo
        area: "Dharampeth",
        price: 8500,
        rating: 5.0,
        gender: "Any",
        imageUrl: photoUrls[0] || "",
        photos: photoUrls,
        isFavorited: false,
        safetyScore: 9.0,
        type: "Hostel",
        description: "Experience comfortable living in this stylish student accommodation.",
        createdAt: serverTimestamp(),
      }

      await addDoc(collection(db, "hostels"), hostelData)
      
      sessionStorage.removeItem('pending_listing_photos')
      toast({ title: "Success!", description: "Your student nest has been listed." })
      router.push("/dashboard/owner")
    } catch (error) {
      console.error("Save error:", error)
      toast({ variant: "destructive", title: "Error", description: "Failed to create listing." })
    } finally {
      setIsSaving(false)
    }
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
      <main className="flex-grow flex items-center justify-center pt-32 pb-40 px-6 lg:px-12 overflow-y-auto">
        <div className="max-w-[640px] w-full mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight">
              Now, let's give your student nest a title
            </h1>
            <p className="text-muted-foreground font-medium">
              Short titles work best. Have fun with it – you can always change it later.
            </p>
          </div>

          <div className="space-y-2">
            <Textarea
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, MAX_LENGTH))}
              className="min-h-[180px] text-xl font-medium p-6 rounded-2xl border-border focus-visible:ring-primary/20 resize-none leading-relaxed"
              placeholder="e.g. Peaceful Garden PG for Boys"
            />
            <p className="text-xs font-black text-muted-foreground tracking-tighter">
              {title.length}/{MAX_LENGTH}
            </p>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        {/* Progress Bar Segments - Final Step of Step 2 logic */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/photos" className="text-sm font-bold underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              disabled={isSaving || !title.trim()}
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98] min-w-[140px]"
            >
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
