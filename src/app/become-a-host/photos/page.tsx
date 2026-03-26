"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Camera, Plus, Loader2, X, CheckCircle2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

/**
 * High-speed browser-side image compression.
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
        const MAX_DIM = 1200; 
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
        if (!ctx) return reject(new Error('Canvas failed'));
        
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Optimization failed'));
        }, 'image/jpeg', 0.85);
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
  statusText: string;
  error?: string;
}

export default function PhotosPage() {
  const [photos, setPhotos] = React.useState<PhotoItem[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  const uploadToCloudinary = (file: Blob, targetId: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
      
      // Prototype Fallback: If no keys are provided, we simulate a successful upload for the demo
      if (!cloudName || !uploadPreset) {
        console.warn("Cloudinary configuration missing. Running in Prototype Mode.");
        let p = 0;
        const interval = setInterval(() => {
          p += 10;
          setPhotos(prev => prev.map(photo => 
            photo.id === targetId ? { ...photo, progress: p, statusText: `Demo Syncing ${p}%` } : photo
          ));
          if (p >= 100) {
            clearInterval(interval);
            // Return a high-quality stable placeholder so the user can see their listing working
            resolve(`https://picsum.photos/seed/${targetId}/1200/800`);
          }
        }, 150);
        return;
      }

      const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
      const xhr = new XMLHttpRequest();
      const fd = new FormData();
      
      xhr.open('POST', url, true);
      xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const p = Math.round((e.loaded * 100.0) / e.total);
          setPhotos(prev => prev.map(photo => 
            photo.id === targetId ? { ...photo, progress: Math.max(p, 5), statusText: `Syncing ${p}%` } : photo
          ));
        }
      });

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText);
            resolve(response.secure_url);
          } else {
            console.error("Cloudinary Response:", xhr.responseText);
            const errorMsg = xhr.status === 401 ? "Unauthorized" : "Cloud Connection Error";
            reject(new Error(errorMsg));
          }
        }
      };

      fd.append('upload_preset', uploadPreset);
      fd.append('file', file);
      xhr.send(fd);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files)
    const newItems = files.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      localUrl: URL.createObjectURL(f),
      remoteUrl: "",
      isUploading: true,
      progress: 0,
      statusText: "Initializing..."
    }))
    
    setPhotos(prev => [...prev, ...newItems])

    files.forEach(async (file, index) => {
      const targetId = newItems[index].id;
      try {
        setPhotos(prev => prev.map(p => p.id === targetId ? { ...p, statusText: "Optimizing..." } : p));
        const compressedBlob = await compressImage(file);
        
        const remoteUrl = await uploadToCloudinary(compressedBlob, targetId);
        
        setPhotos(prev => prev.map(p => 
          p.id === targetId ? { ...p, remoteUrl, isUploading: false, statusText: "Ready", progress: 100 } : p
        ));
      } catch (err: any) {
        console.error("Upload error details:", err);
        setPhotos(prev => prev.map(p => p.id === targetId ? { ...p, isUploading: false, error: err.message || "Error", statusText: "Failed" } : p));
        toast({ variant: "destructive", title: "Storage Issue", description: "Could not sync with cloud. Check your connection or keys." });
      }
    });
  }

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const handleNext = () => {
    const uploadedUrls = photos.filter(p => !!p.remoteUrl).map(p => p.remoteUrl)
    if (uploadedUrls.length === 0) {
      toast({ title: "Photos required", description: "Please upload at least one photo." })
      return
    }
    sessionStorage.setItem('pending_listing_photos', JSON.stringify(uploadedUrls))
    router.push("/become-a-host/title")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body text-foreground">
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50 shadow-sm">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/owner">
            <button className="rounded-full px-6 py-2.5 font-bold text-xs hover:bg-muted border border-border transition-colors uppercase tracking-widest">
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
              We use optimized cloud storage for student-speed viewing.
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
                <div key={photo.id} className="relative aspect-video rounded-xl overflow-hidden bg-muted group border shadow-sm">
                  <Image 
                    src={photo.localUrl} 
                    alt="Preview" 
                    fill 
                    className={cn("object-cover transition-all duration-500", photo.isUploading ? "opacity-40 grayscale" : "opacity-100")}
                  />
                  
                  {photo.isUploading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 text-center">
                        <div className="w-full max-w-[120px] space-y-3">
                            <Progress value={photo.progress} className="h-1.5 bg-white/20" />
                            <p className="text-[10px] font-black text-white uppercase tracking-widest drop-shadow-md">
                                {photo.statusText}
                            </p>
                        </div>
                    </div>
                  )}

                  {photo.error && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/20 text-white backdrop-blur-[2px]">
                        <AlertCircle className="h-6 w-6 mb-1" />
                        <span className="text-[8px] font-black uppercase tracking-tighter">Error: {photo.error}</span>
                    </div>
                  )}

                  {!photo.isUploading && !photo.error && (
                    <div className="absolute top-2 left-2 p-1.5 bg-white/95 rounded-full shadow-lg animate-in zoom-in-50">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                        onClick={() => removePhoto(photo.id)}
                        className="p-2 bg-white rounded-full shadow-2xl hover:scale-110 transition-transform"
                    >
                        <X className="h-5 w-5 text-destructive" />
                    </button>
                  </div>
                </div>
              ))}
              {photos.length < 10 && (
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-video border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-foreground transition-all bg-muted/5 group active:scale-[0.98]"
                >
                    <Plus className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">Add more</span>
                </button>
              )}
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-[4/3] w-full border-2 border-dashed border-border rounded-[2.5rem] flex flex-col items-center justify-center gap-6 group hover:border-primary/50 transition-all cursor-pointer bg-muted/5 active:scale-[0.99]"
            >
              <div className="relative">
                  <div className="p-8 bg-white rounded-3xl shadow-xl border border-border group-hover:scale-105 transition-transform">
                    <Camera className="h-12 w-12 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                  </div>
                  <div className="absolute -top-3 -right-3 bg-primary text-white rounded-full p-2 shadow-lg border-4 border-white">
                      <Plus className="h-5 w-5" strokeWidth={3} />
                  </div>
              </div>
              <div className="text-center space-y-1">
                <p className="font-black text-lg text-foreground">Upload property photos</p>
                <p className="text-sm text-muted-foreground font-medium">Select up to 10 images of rooms and areas</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border shadow-[0_-1px_10px_rgba(0,0,0,0.02)]">
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/amenities" className="text-sm font-bold underline hover:bg-muted px-4 py-2 rounded-lg transition-colors text-foreground uppercase tracking-widest">
              Back
            </Link>
            <Button 
              disabled={photos.length === 0 || photos.some(p => p.isUploading)}
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-xl transition-all active:scale-[0.98] min-w-[140px]"
            >
              {photos.some(p => p.isUploading) ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Syncing...</>
              ) : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
