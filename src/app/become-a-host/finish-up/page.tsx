
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Loader2, Sparkles, Rocket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import placeholders from "@/app/lib/placeholder-images.json"

export default function FinishUpPage() {
  const [isSaving, setIsSaving] = React.useState(false)
  const { user } = useUser()
  const db = useFirestore()
  const { toast } = useToast()
  const router = useRouter()

  const handlePublish = async () => {
    if (!user || !db) return

    setIsSaving(true)
    try {
      const title = sessionStorage.getItem('pending_listing_title') || "New Student Nest"
      const highlightsStr = sessionStorage.getItem('pending_listing_highlights')
      const highlights = highlightsStr ? JSON.parse(highlightsStr) : []
      const capacityStr = sessionStorage.getItem('pending_listing_capacity')
      const capacity = capacityStr ? JSON.parse(capacityStr) : { totalStudents: 4, individualBeds: 4, studentRooms: 2 }
      const addressStr = sessionStorage.getItem('pending_listing_address')
      const address = addressStr ? JSON.parse(addressStr) : { locality: "Dharampeth", city: "Nagpur", street: "", state: "Maharashtra" }
      const photoUrlsStr = sessionStorage.getItem('pending_listing_photos')
      const photoUrls = photoUrlsStr ? JSON.parse(photoUrlsStr) : []
      const qrUrl = sessionStorage.getItem('pending_listing_qr_url') || ""

      const generatedDescription = highlights.length > 0 
        ? `This property is ${highlights.join(' and ')}. Perfect for students looking for a comfortable and convenient stay in Nagpur.`
        : "Welcome to your new student home. This property offers all the essentials for a successful academic journey."

      const hostelData = {
        name: title,
        ownerUid: user.uid,
        city: address.city || "Nagpur",
        area: address.locality || "Dharampeth",
        address: `${address.street}, ${address.locality}, ${address.city}`,
        price: 8500,
        rating: 5.0,
        gender: "Any",
        imageUrl: photoUrls[0] || placeholders.hostel.src,
        photos: photoUrls.length > 0 ? photoUrls : [placeholders.hostel.src],
        isFavorited: false,
        safetyScore: 9.0,
        type: "Hostel",
        description: generatedDescription,
        totalCapacity: capacity.totalStudents,
        individualBeds: capacity.individualBeds,
        studentRooms: capacity.studentRooms,
        paymentQrUrl: qrUrl,
        createdAt: serverTimestamp(),
      }

      await addDoc(collection(db, "hostels"), hostelData)
      
      sessionStorage.clear()
      
      toast({ title: "Success!", description: "Your student nest is now live. Storage synced." })
      router.push("/dashboard/owner/listings")
    } catch (error) {
      console.error("Save error:", error)
      toast({ variant: "destructive", title: "Error", description: "Failed to publish listing." })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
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

      <main className="flex-grow flex items-center justify-center pt-24 pb-32 px-6 lg:px-12">
        <div className="container max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          
          <div className="space-y-6">
            <span className="text-base font-bold text-foreground">Step 3</span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground tracking-tight leading-[1.1]">
              Ready to publish your nest
            </h1>
            <p className="text-lg text-muted-foreground font-medium leading-relaxed max-w-md">
              Review your details and visuals. Once you publish, students will be able to see and request your property instantly.
            </p>
          </div>

          <div className="relative aspect-square w-full bg-primary/5 rounded-[3rem] border-2 border-dashed border-primary/20 flex flex-col items-center justify-center gap-6 overflow-hidden">
            <div className="p-8 bg-white rounded-[2rem] shadow-2xl">
                <Rocket className="h-20 w-20 text-primary" />
            </div>
            <div className="flex gap-2">
                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                <span className="text-sm font-black uppercase tracking-widest text-primary">Cloud Sync Ready</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t">
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/payment-setup" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              disabled={isSaving}
              onClick={handlePublish}
              className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98]"
            >
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Publish Listing"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
