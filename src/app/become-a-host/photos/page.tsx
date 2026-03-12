
"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Bird, Camera, Plus, Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser, useStorage, useFirestore } from "@/firebase"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"

export default function PhotosPage() {
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([])
  const [previews, setPreviews] = React.useState<string[]>([])
  const [isUploading, setIsUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { user } = useUser()
  const storage = useStorage()
  const db = useFirestore()
  const { toast } = useToast()
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setSelectedFiles((prev) => [...prev, ...files])
      
      const newPreviews = files.map((file) => URL.createObjectURL(file))
      setPreviews((prev) => [...prev, ...newPreviews])
    }
  }

  const removePhoto = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => {
      const newPreviews = [...prev]
      URL.revokeObjectURL(newPreviews[index])
      return newPreviews.filter((_, i) => i !== index)
    })
  }

  const handleNext = async () => {
    if (!user || !storage || !db) return
    if (selectedFiles.length === 0) {
      toast({ title: "Photos required", description: "Please add at least one photo of your student nest." })
      return
    }

    setIsUploading(true)
    try {
      const uploadPromises = selectedFiles.map(async (file) => {
        const timestamp = Date.now()
        const storageRef = ref(storage, `hostel-photos/${user.uid}/${timestamp}_${file.name}`)
        const snapshot = await uploadBytes(storageRef, file)
        return getDownloadURL(snapshot.ref)
      })

      const downloadUrls = await Promise.all(uploadPromises)

      // Create a draft listing in Firestore
      // In a real app, you'd carry over state from previous steps
      const hostelData = {
        name: "My Student Nest", // Placeholder, ideally from previous step
        ownerUid: user.uid,
        city: "Nagpur",
        area: "Dharampeth",
        price: 8500,
        rating: 5.0,
        gender: "Any",
        imageUrl: downloadUrls[0], // Primary image
        photos: downloadUrls,
        isFavorited: false,
        safetyScore: 9.0,
        type: "Draft Listing",
        createdAt: serverTimestamp(),
      }

      await addDoc(collection(db, "hostels"), hostelData)
      
      toast({ title: "Listing Saved!", description: "Your property photos have been uploaded successfully." })
      router.push("/dashboard/owner")
    } catch (error) {
      console.error("Upload error:", error)
      toast({ variant: "destructive", title: "Upload Failed", description: "Something went wrong while saving your photos." })
    } finally {
      setIsUploading(false)
    }
  }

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
        <div className="max-w-[640px] w-full mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-foreground">
              Add some photos of your student nest
            </h1>
            <p className="text-muted-foreground font-medium">
              You’ll need 5 photos to get started. You can add more or make changes later.
            </p>
          </div>

          <input 
            type="file" 
            multiple 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange}
          />

          {previews.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {previews.map((src, i) => (
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden group">
                  <Image src={src} alt="Preview" fill className="object-cover" />
                  <button 
                    onClick={() => removePhoto(i)}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4 text-foreground" />
                  </button>
                </div>
              ))}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-video border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-foreground transition-all bg-muted/5"
              >
                <Plus className="h-6 w-6 text-muted-foreground" />
                <span className="text-xs font-bold">Add more</span>
              </button>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-[4/3] w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-6 group hover:border-foreground transition-all cursor-pointer bg-muted/5 active:scale-[0.99]"
            >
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
          )}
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
            <Link href="/become-a-host/amenities" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              disabled={isUploading || selectedFiles.length === 0}
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98] min-w-[140px]"
            >
              {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
