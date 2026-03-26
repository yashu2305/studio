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
      
      // Prototype Fallback: If no keys are provided, we simulate a successful upload
      if (!cloudName || !uploadPreset) {
        console.warn("Cloudinary configuration missing. Running in Prototype Mode.");
        let p = 0;
        const interval = setInterval(() => {
          p += 20;
          setProgress(p);
          setStatusText(`Demo Syncing ${p}%`);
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
      xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const p = Math.round((e.loaded * 100.0) / e.total);
          setProgress(Math.max(p, 10));
          setStatusText(`Syncing ${p}%`);
        }
      });

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText);
            resolve(response.secure_url);
          } else {
            console.error("Cloudinary Error Response:", xhr.responseText);
            reject(new Error(xhr.status === 401 ? "Unauthorized" : "Cloud Connection Failed"));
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
        setStatusText("Syncing...")
        
        const remoteUrl = await uploadToCloudinary(compressedBlob);
        
        setUploadedUrl(remoteUrl);
        setIsUploading(false);
        setStatusText("Ready");
        toast({ title: "QR Processed", description: "Your direct student billing is now active." });
      } catch (err: any) {
        console.error("Cloudinary processing error:", err)
        setIsUploading(false)
        setError(err.message || "Local Processing Error")
        toast({ variant: "destructive", title: "Storage Issue", description: "Unable to sync QR code. Check your credentials." })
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
              Add your payment QR code
            </h1>
            <p className="text-muted-foreground font-medium">
              Students will scan this to pay you directly. We use high-speed cloud verification.
            </p>
          </div>

          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange}
          />

          {uploadedUrl ? (
            <div className="relative aspect-square max-w-[300px] mx-auto rounded-[3.5rem] bg-primary/5 flex flex-col items-center justify-center gap-4 border-2 border-primary shadow-2xl animate-in zoom-in-95 duration-500">
              <div className="p-6 bg-white rounded-3xl shadow-lg border border-primary/10">
                <Check className="h-16 w-16 text-primary" strokeWidth={3} />
              </div>
              <div className="text-center px-4">
                <p className="font-black text-sm uppercase tracking-widest text-primary">Billing Active</p>
                <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Cloud Synchronized</p>
              </div>
              <button 
                onClick={() => setUploadedUrl("")}
                className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg border border-border hover:bg-muted transition-all active:scale-90"
              >
                <X className="h-5 w-5 text-foreground" />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className="aspect-square max-w-[300px] mx-auto border-2 border-dashed border-border rounded-[3rem] flex flex-col items-center justify-center gap-6 group hover:border-primary/50 transition-all cursor-pointer bg-muted/5 active:scale-[0.99]"
            >
              <div className="relative w-full px-12 text-center">
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-6 w-full">
                        <div className="p-6 bg-white rounded-3xl shadow-xl border border-border">
                            <Loader2 className="h-12 w-12 text-primary animate-spin" strokeWidth={2.5} />
                        </div>
                        <div className="w-full space-y-3">
                            <Progress value={progress} className="h-2 bg-primary/10" />
                            <p className="text-[10px] font-black text-primary text-center uppercase tracking-widest">
                                {statusText}
                            </p>
                        </div>
                    </div>
                  ) : error ? (
                    <div className="flex flex-col items-center gap-4">
                        <div className="p-6 bg-destructive/10 rounded-3xl border-2 border-destructive/20 text-destructive">
                            <AlertCircle className="h-12 w-12" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-black text-destructive uppercase tracking-widest">Sync Problem</p>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase">{error}</p>
                        </div>
                        <Button variant="outline" size="sm" className="rounded-xl h-8 text-[10px] font-black uppercase">Try Again</Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-6">
                        <div className="relative">
                            <div className="p-8 bg-white rounded-3xl shadow-xl border border-border group-hover:scale-105 transition-transform">
                                <QrCode className="h-12 w-12 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
                            </div>
                            <div className="absolute -top-3 -right-3 bg-foreground text-background rounded-full p-2 shadow-lg border-4 border-white">
                                <Plus className="h-5 w-5" strokeWidth={3} />
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="font-black text-sm uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
                                Add QR Code
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tighter opacity-60">UPI / GPay Preferred</p>
                        </div>
                    </div>
                  )}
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
            <Link href="/become-a-host/description" className="text-sm font-bold underline hover:bg-muted px-4 py-2 rounded-lg transition-colors text-foreground uppercase tracking-widest">
              Back
            </Link>
            <Button 
              disabled={isUploading || !uploadedUrl}
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-xl transition-all active:scale-[0.98] min-w-[140px]"
            >
              {isUploading ? "Syncing..." : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
