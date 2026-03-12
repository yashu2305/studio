
"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Bird, QrCode, Plus, Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser, useStorage } from "@/firebase"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { useToast } from "@/hooks/use-toast"

export default function PaymentSetupPage() {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [isUploading, setIsUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { user } = useUser()
  const storage = useStorage()
  const { toast } = useToast()
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const removePhoto = () => {
    if (preview) URL.revokeObjectURL(preview)
    setSelectedFile(null)
    setPreview(null)
  }

  const handleNext = async () => {
    if (!selectedFile) {
        toast({ title: "QR Code required", description: "Please upload your payment QR code so students can pay rent." })
        return
    }

    if (!user || !storage) {
        // Fallback for demo
        sessionStorage.setItem('pending_listing_qr', 'https://placehold.co/250x250?text=Payment+QR')
        router.push("/become-a-host/finish-up")
        return
    }

    setIsUploading(true)
    try {
      const timestamp = Date.now()
      const storageRef = ref(storage, `payment-qrs/${user.uid}/${timestamp}_qr.png`)
      const snapshot = await uploadBytes(storageRef, selectedFile)
      const downloadUrl = await getDownloadURL(snapshot.ref)
      
      sessionStorage.setItem('pending_listing_qr', downloadUrl)
      router.push("/become-a-host/finish-up")
    } catch (error) {
      console.error("Upload error:", error)
      toast({ variant: "destructive", title: "Upload Failed", description: "Failed to save your payment QR code." })
    } finally {
      setIsUploading(false)
    }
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
            <h1 className="text-3xl font-black tracking-tight leading-[1.1]">
              Add your payment QR code
            </h1>
            <p className="text-muted-foreground font-medium">
              Upload your UPI or Banking QR code. Students will scan this to pay their monthly rent and deposits directly to you.
            </p>
          </div>

          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange}
          />

          {preview ? (
            <div className="relative aspect-square max-w-[300px] mx-auto rounded-2xl overflow-hidden border-4 border-muted group shadow-xl">
              <Image src={preview} alt="QR Preview" fill className="object-cover" />
              <button 
                onClick={removePhoto}
                className="absolute top-4 right-4 p-2 bg-white/90 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-5 w-5 text-foreground" />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square max-w-[300px] mx-auto border-2 border-dashed border-border rounded-3xl flex flex-col items-center justify-center gap-6 group hover:border-foreground transition-all cursor-pointer bg-muted/5 active:scale-[0.99]"
            >
              <div className="relative">
                  <QrCode className="h-20 w-20 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                  <div className="absolute -top-2 -right-2 bg-foreground text-background rounded-full p-1 shadow-lg border-2 border-white">
                      <Plus className="h-5 w-5" />
                  </div>
              </div>
              <div className="text-center">
                <p className="font-black text-sm uppercase tracking-widest text-muted-foreground group-hover:text-foreground">Upload QR Code</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG or JPEG</p>
              </div>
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
            <Link href="/become-a-host/description" className="text-sm font-bold underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              disabled={isUploading || !selectedFile}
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
