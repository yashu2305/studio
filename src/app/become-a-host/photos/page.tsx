"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Camera, Plus, Loader2, X, CheckCircle2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"
import { useStorage, useUser } from "@/firebase"
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

/**
 * Compresses an image file to a manageable size for rapid student access.
 */
async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 1000; 
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIM) { height *= MAX_DIM / width; width = MAX_DIM; }
        } else {
          if (height > MAX_DIM) { width *= MAX_DIM / height; height = MAX_DIM; }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Optimization failed'));
        }, 'image/jpeg', 0.75);
      };
      img.onerror = () => reject(new Error('Invalid image file'));
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
  });
}

interface PhotoItem {
  id: string;
  localUrl: string;
  remoteUrl: string;
  isUploading: boolean;
  progress: number;
  error?: boolean;
}

export default function PhotosPage() {
  const [photos, setPhotos] = React.useState<PhotoItem[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()
  const storage = useStorage()
  const { user } = useUser()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !storage || !user) {
        if (!storage) toast({ variant: "destructive", title: "Storage Error", description: "Cloud storage is not connected." });
        return;
    }

    const files = Array.from(e.target.files)
    const newItems = files.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      localUrl: URL.createObjectURL(f),
      remoteUrl: "",
      isUploading: true,
      progress: 0
    }))
    
    setPhotos(prev => [...prev, ...newItems])

    files.forEach(async (file, index) => {
      const targetId = newItems[index].id;
      try {
        const compressedBlob = await compressImage(file);
        const storageRef = ref(storage, `hostel-photos/${user.uid}/${Date.now()}-${file.name.replace(/\s/g, '_')}`);
        
        const uploadTask = uploadBytesResumable(storageRef, compressedBlob);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setPhotos(prev => prev.map(p => 
              p.id === targetId ? { ...p, progress } : p
            ));
          }, 
          (error) => {
            console.error("Upload error:", error);
            setPhotos(prev => prev.map(p => 
              p.id === targetId ? { ...p, isUploading: false, error: true } : p
            ));
            toast({ variant: "destructive", title: "Upload Failed", description: "Could not save one or more photos." });
          }, 
          () => {
            getDownloadURL(uploadTask.snapshot.ref).then((downloadUrl) => {
              setPhotos(prev => prev.map(p => 
                p.id === targetId ? { ...p, remoteUrl: downloadUrl, isUploading: false, progress: 100 } : p
              ));
            });
          }
        );
      } catch (error) {
        console.error("Compression error:", error);
        setPhotos(prev => prev.map(p => 
          p.id === targetId ? { ...p, isUploading: false, error: true } : p
        ));
      }
    });
  }

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const handleNext = () => {
    const uploadedUrls = photos.filter(p => !!p.remoteUrl).map(p => p.remoteUrl)
    if (uploadedUrls.length === 0) {
      toast({ title: "Photos required", description: "Please add at least one photo of your place." })
      return
    }
    sessionStorage.setItem('pending_listing_photos', JSON.stringify(uploadedUrls))
    router.push("/become-a-host/title")
  }

  const allFinished = photos.every(p => !p.isUploading);
  const someSuccessful = photos.some(p => !!p.remoteUrl);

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
            <h1 className="text-3xl font-black tracking-tight leading-none">
              Add some photos of your student nest
            </h1>
            <p className="text-muted-foreground font-medium">
              High-resolution photos compressed for lightning-fast student browsing.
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

          {photos.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative aspect-video rounded-xl overflow-hidden bg-muted group border">
                  <Image 
                    src={photo.localUrl} 
                    alt="Preview" 
                    fill 
                    className={cn("object-cover transition-opacity", photo.isUploading ? "opacity-50" : "opacity-100")}
                  />
                  
                  {photo.isUploading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 text-center">
                        <div className="w-full space-y-2">
                            <Progress value={photo.progress} className="h-1.5 bg-white/20" />
                            <p className="text-[10px] font-black text-white uppercase tracking-widest drop-shadow-md">
                                Uploading {Math.round(photo.progress)}%
                            </p>
                        </div>
                    </div>
                  )}

                  {photo.error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-destructive/20">
                        <AlertCircle className="h-6 w-6 text-destructive" />
                    </div>
                  )}

                  {!photo.isUploading && !photo.error && (
                    <div className="absolute top-2 left-2 p-1 bg-white/95 rounded-md shadow-sm animate-in zoom-in-50">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                        onClick={() => removePhoto(photo.id)}
                        className="p-2 bg-white rounded-full shadow-xl hover:scale-110 transition-transform"
                    >
                        <X className="h-5 w-5 text-destructive" />
                    </button>
                  </div>
                </div>
              ))}
              {photos.length < 10 && (
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-video border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-foreground transition-all bg-muted/5 group"
                >
                    <Plus className="h-6 w-6 text-muted-foreground group-hover:text-foreground" />
                    <span className="text-xs font-bold text-muted-foreground group-hover:text-foreground">Add more</span>
                </button>
              )}
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-[4/3] w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-6 group hover:border-foreground transition-all cursor-pointer bg-muted/5 active:scale-[0.99]"
            >
              <div className="relative">
                  <Camera className="h-16 w-16 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                  <div className="absolute -top-2 -right-2 bg-foreground text-background rounded-full p-1 shadow-lg border-2 border-white">
                      <Plus className="h-5 w-5" />
                  </div>
              </div>
              <Button variant="outline" className="border-foreground font-black h-12 px-8 rounded-xl hover:bg-muted text-foreground">
                  Select from device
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
            <Link href="/become-a-host/amenities" className="text-sm font-bold underline hover:bg-muted px-4 py-2 rounded-lg transition-colors text-foreground">
              Back
            </Link>
            <Button 
              disabled={!someSuccessful || !allFinished}
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98] min-w-[140px]"
            >
              {!allFinished ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Syncing...</>
              ) : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
