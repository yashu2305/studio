
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Camera, Plus, Loader2, X, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"
import { useStorage, useUser } from "@/firebase"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"

export default function PhotosPage() {
  const [previews, setPreviews] = React.useState<string[]>([])
  const [uploading, setUploading] = React.useState(false)
  const [uploadedUrls, setUploadedUrls] = React.useState<string[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()
  const storage = useStorage()
  const { user } = useUser()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !storage || !user) return

    const files = Array.from(e.target.files)
    setUploading(true)

    try {
      const uploadPromises = files.map(async (file) => {
        // Create a unique path for each image
        const storageRef = ref(storage, `hostel-photos/${user.uid}/${Date.now()}-${file.name}`)
        const snapshot = await uploadBytes(storageRef, file)
        const downloadUrl = await getDownloadURL(snapshot.ref)
        return { downloadUrl, localUrl: URL.createObjectURL(file) }
      })

      const results = await Promise.all(uploadPromises)
      
      const newDownloadUrls = results.map(r => r.downloadUrl)
      const newLocalUrls = results.map(r => r.localUrl)
      
      setPreviews((prev) => [...prev, ...newLocalUrls])
      setUploadedUrls((prev) => [...prev, ...newDownloadUrls])
      
      toast({ title: "Upload Complete", description: `${files.length} photos saved to cloud.` })
    } catch (error) {
      console.error("Upload error:", error)
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not save photos. Please check your connection." })
    } finally {
      setUploading(false)
    }
  }

  const removePhoto = (index: number) => {
    setPreviews((prev) => prev.filter((_, i) => i !== index))
    setUploadedUrls((prev) => prev.filter((_, i) => i !== index))
  }

  const handleNext = () => {
    if (uploadedUrls.length === 0) {
      toast({ title: "Photos required", description: "Please add at least one photo of your student nest." })
      return
    }
    sessionStorage.setItem('pending_listing_photos', JSON.stringify(uploadedUrls))
    router.push("/become-a-host/title")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body text-foreground">
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/owner">
            <button className="rounded-full px-6 py-2.5 font-bold text-xs hover:bg-muted border border-border transition-colors">
              Save & exit
            </button>
          </Link>
        </div>
      </header>

      <main className="flex-grow pt-32 pb-40 px-6 lg:px-12 overflow-y-auto">
        <div className="max-w-[640px] w-full mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight">
              Add some photos of your student nest
            </h1>
            <p className="text-muted-foreground font-medium">
              Real photos help students trust your listing and make faster decisions.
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
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-muted group">
                  <Image 
                    src={src} 
                    alt={`Preview ${i}`} 
                    fill 
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                        onClick={() => removePhoto(i)}
                        className="p-2 bg-white rounded-full shadow-xl"
                    >
                        <X className="h-5 w-5 text-destructive" />
                    </button>
                  </div>
                  <div className="absolute top-2 left-2 p-1 bg-white/90 rounded-md">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                  </div>
                </div>
              ))}
              {previews.length < 10 && (
                <button 
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-video border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-foreground transition-all bg-muted/5"
                >
                    {uploading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <Plus className="h-6 w-6 text-muted-foreground" />}
                    <span className="text-xs font-bold">{uploading ? "Uploading..." : "Add more"}</span>
                </button>
              )}
            </div>
          ) : (
            <div 
              onClick={() => !uploading && fileInputRef.current?.click()}
              className="aspect-[4/3] w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-6 group hover:border-foreground transition-all cursor-pointer bg-muted/5 active:scale-[0.99]"
            >
              <div className="relative">
                  <Camera className="h-16 w-16 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                  <div className="absolute -top-2 -right-2 bg-foreground text-background rounded-full p-1 shadow-lg border-2 border-white">
                      <Plus className="h-4 w-4" />
                  </div>
              </div>
              <Button variant="outline" className="border-foreground font-black h-12 px-8 rounded-xl hover:bg-muted text-foreground" disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {uploading ? "Uploading to Cloud..." : "Select from device"}
              </Button>
            </div>
          )}
        </div>
      </main>

      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/amenities" className="text-sm font-bold underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              disabled={uploading || uploadedUrls.length === 0}
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98] min-w-[140px]"
            >
              {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
