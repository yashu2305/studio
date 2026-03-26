"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, QrCode, Plus, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

export default function PaymentSetupPage() {
  const [selectedFile, setSelectedFile] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0])
      setSelectedFile(url)
      toast({ title: "QR selected", description: "Visual preview only. Data storage is inactive." })
    }
  }

  const handleNext = () => {
    sessionStorage.setItem('pending_listing_qr_preview', 'true')
    router.push("/become-a-host/finish-up")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body text-foreground">
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50 border-b shadow-sm">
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
              Set up your billing QR
            </h1>
            <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
              Visual preview only. No data will be stored in the cloud.
            </p>
          </div>

          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />

          {selectedFile ? (
            <div className="relative aspect-square max-w-[320px] mx-auto rounded-[3.5rem] bg-primary/5 flex flex-col items-center justify-center gap-6 border-4 border-primary shadow-2xl">
              <div className="p-8 bg-white rounded-3xl shadow-lg border border-primary/5">
                <Check className="h-20 w-20 text-primary" strokeWidth={4} />
              </div>
              <div className="text-center px-6">
                <p className="font-black text-lg uppercase tracking-widest text-primary">QR Selected</p>
                <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-widest opacity-60">Visual Preview Mode</p>
              </div>
              <button onClick={() => setSelectedFile(null)} className="absolute top-6 right-6 p-2.5 bg-white rounded-full shadow-xl border border-border hover:bg-muted transition-all">
                <Plus className="h-5 w-5 rotate-45 text-destructive" />
              </button>
            </div>
          ) : (
            <div onClick={() => fileInputRef.current?.click()} className="aspect-square max-w-[320px] mx-auto border-2 border-dashed border-primary/20 rounded-[3.5rem] flex flex-col items-center justify-center gap-8 group hover:border-primary transition-all cursor-pointer bg-primary/[0.02] shadow-inner">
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
                      <p className="font-black text-xl text-primary tracking-tight">Select Billing QR</p>
                      <p className="text-[10px] text-muted-foreground mt-2 font-bold uppercase tracking-widest opacity-60">Cloud storage disabled</p>
                  </div>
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
            <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-12 rounded-xl shadow-2xl transition-all active:scale-[0.98] min-w-[160px]">
              Final Step
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
