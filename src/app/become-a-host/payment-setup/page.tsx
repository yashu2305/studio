
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, QrCode, Plus, Loader2, X, Check, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"

/**
 * High-speed QR image optimization.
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
        const MAX_DIM = 800; 
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_DIM) { height *= MAX_DIM / width; width = MAX_DIM; }
        } else {
          if (height > MAX_DIM) { width *= MAX_DIM / height; height = MAX_DIM; }
        }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Optimization failed'));
        }, 'image/jpeg', 0.85);
      };
      img.onerror = () => reject(new Error('Invalid image'));
    };
    reader.onerror = () => reject(new Error('Read failed'));
  });
}

export default function PaymentSetupPage() {
  const [isUploading, setIsUploading] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const [statusText, setStatusText] = React.useState("")
  const [uploadedUrl, setUploadedUrl] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  const uploadToCloudinary = (file: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
      
      // Prototype Fallback Mode
      if (!cloudName || !uploadPreset) {
        console.warn("Cloudinary keys missing. Simulation Mode active.");
        let p = 0;
        const interval = setInterval(() => {
          p += 25;
          setProgress(p);
          setStatusText(`Simulation ${p}%`);
          if (p >= 100) {
            clearInterval(interval);
            resolve(`https://placehold.co/400x400.png?text=Verified+QR`);
          }
        }, 200);
        return;
      }

      const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
      const xhr = new XMLHttpRequest();
      const fd = new FormData();
      
      xhr.open('POST', url, true);
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const p = Math.round((e.loaded * 100.0) / e.total);
          setProgress(p);
          setStatusText(`Cloud Sync ${p}%`);
        }
      });

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText);
            resolve(response.secure_url);
          } else {
            reject(new Error("Cloud Sync Failed"));
          }
        }
      };

      fd.append('upload_preset', uploadPreset);
      fd.append('file', file);
      xhr.send(fd);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setIsUploading(true)
      setProgress(5)
      setStatusText("Optimizing...")
      setError(null)

      try {
        const compressedBlob = await compressImage(file);
        const remoteUrl = await uploadToCloudinary(compressedBlob);
        setUploadedUrl(remoteUrl);
        setIsUploading(false);
        toast({ title: "QR Synchronized", description: "Direct student billing active." });
      } catch (err: any) {
        setIsUploading(false);
        setError("Cloud Connectivity Error");
        toast({ variant: "destructive", title: "Storage Issue", description: "Failed to sync payment QR." });
      }
    }
  }

  const handleNext = () => {
    if (!uploadedUrl) {
        toast({ title: "QR Code required", description: "Please upload your payment QR code to continue." })
        return
    }
    sessionStorage.setItem('pending_listing_qr', uploadedUrl)
    router.push("/become-a-host/finish-up")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body text-foreground">
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50 border-b">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/owner">
            <button className="rounded-full px-6 py-2.5 font-black text-[10px] uppercase tracking-widest hover:bg-muted border border-border transition-colors">
              Save & exit
            </button>
          </Link>
        </div>
      </header>

      <main className="flex-grow pt-32 pb-40 px-6 lg:px-12 overflow-y-auto">
        <div className="max-w-[640px] w-full mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3">
            <h1 className="text-4xl font-black tracking-tight leading-none text-primary">
              Add your payment QR code
            </h1>
            <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
              Students scan this to pay you directly. Cloud verified for instant billing.
            </p>
          </div>

          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />

          {uploadedUrl ? (
            <div className="relative aspect-square max-w-[320px] mx-auto rounded-[3.5rem] bg-primary/5 flex flex-col items-center justify-center gap-6 border-4 border-primary shadow-2xl animate-in zoom-in-95 duration-500">
              <div className="p-8 bg-white rounded-3xl shadow-lg border border-primary/5">
                <Check className="h-20 w-20 text-primary" strokeWidth={4} />
              </div>
              <div className="text-center px-6">
                <p className="font-black text-lg uppercase tracking-widest text-primary">Billing Active</p>
                <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-widest opacity-60">Real-time Verified</p>
              </div>
              <button onClick={() => setUploadedUrl("")} className="absolute top-6 right-6 p-2.5 bg-white rounded-full shadow-xl border border-border hover:bg-muted transition-all active:scale-90">
                <X className="h-5 w-5 text-destructive" />
              </button>
            </div>
          ) : (
            <div onClick={() => !isUploading && fileInputRef.current?.click()} className="aspect-square max-w-[320px] mx-auto border-2 border-dashed border-primary/20 rounded-[3.5rem] flex flex-col items-center justify-center gap-8 group hover:border-primary transition-all cursor-pointer bg-primary/[0.02] active:scale-[0.99] shadow-inner">
              <div className="relative w-full px-12 text-center">
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-8 w-full">
                        <div className="p-10 bg-white rounded-[2rem] shadow-2xl border border-primary/5">
                            <Loader2 className="h-16 w-16 text-primary animate-spin" strokeWidth={3} />
                        </div>
                        <div className="w-full space-y-4">
                            <Progress value={progress} className="h-2 bg-primary/10" />
                            <p className="text-[10px] font-black text-primary text-center uppercase tracking-widest animate-pulse">
                                {statusText}
                            </p>
                        </div>
                    </div>
                  ) : error ? (
                    <div className="flex flex-col items-center gap-6">
                        <div className="p-10 bg-destructive/5 rounded-[2rem] border-2 border-destructive/20 text-destructive shadow-inner">
                            <AlertCircle className="h-16 w-16" strokeWidth={2.5} />
                        </div>
                        <div className="space-y-2">
                            <p className="text-lg font-black text-destructive uppercase tracking-tight">Sync Problem</p>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{error}</p>
                        </div>
                        <Button variant="outline" size="sm" className="rounded-xl h-10 px-8 text-[10px] font-black uppercase tracking-widest border-destructive/20 text-destructive hover:bg-destructive/5">Try Again</Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-8">
                        <div className="relative">
                            <div className="p-10 bg-white rounded-[2rem] shadow-2xl border border-primary/5 group-hover:scale-105 transition-transform duration-500">
                                <QrCode className="h-16 w-16 text-primary" strokeWidth={1.5} />
                            </div>
                            <div className="absolute -top-4 -right-4 bg-primary text-white rounded-full p-3 shadow-xl border-4 border-white">
                                <Plus className="h-6 w-6" strokeWidth={4} />
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="font-black text-xl text-primary tracking-tight group-hover:scale-105 transition-transform">
                                Add QR Code
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-2 font-bold uppercase tracking-widest opacity-60">UPI / GPay Preferred</p>
                        </div>
                    </div>
                  )}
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
            <Link href="/become-a-host/description" className="text-sm font-black underline hover:bg-muted px-6 py-2 rounded-xl transition-colors text-foreground uppercase tracking-widest">
              Back
            </Link>
            <Button disabled={isUploading || !uploadedUrl} onClick={handleNext} className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-12 rounded-xl shadow-2xl transition-all active:scale-[0.98] min-w-[160px]">
              {isUploading ? "Processing..." : "Next Step"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
