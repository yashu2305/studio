"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Home, Utensils, ShieldCheck, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser } from "@/firebase"

export default function BecomeAHostPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login?redirect=/become-a-host");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      </div>
    )
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      <header className="h-20 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <Link href="/">
          <Button variant="outline" className="rounded-full px-6 font-bold text-xs border-border hover:bg-muted">
            Exit
          </Button>
        </Link>
      </header>

      <main className="flex-grow flex items-center justify-center pt-20 pb-24 px-6 lg:px-12">
        <div className="container max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground tracking-tight leading-[1.1]">
              It’s easy to host students on Nest Easy
            </h1>
          </div>

          <div className="space-y-8">
            <div className="flex items-center justify-between group cursor-pointer py-6 border-b border-border hover:bg-muted/10 transition-colors">
              <div className="flex gap-6 max-w-sm">
                <span className="text-xl font-black text-foreground/20">1</span>
                <div>
                  <h3 className="text-lg font-black text-foreground mb-1">Tell us about your property</h3>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                    Share basic info, such as whether it's a hostel or PG, and how many students it can house.
                  </p>
                </div>
              </div>
              <div className="relative h-16 w-16 rounded-xl bg-muted flex items-center justify-center shrink-0 shadow-sm border border-border/50">
                <Home className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </div>

            <div className="flex items-center justify-between group cursor-pointer py-6 border-b border-border hover:bg-muted/10 transition-colors">
              <div className="flex gap-6 max-w-sm">
                <span className="text-xl font-black text-foreground/20">2</span>
                <div>
                  <h3 className="text-lg font-black text-foreground mb-1">Highlight student amenities</h3>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                    Add photos of rooms and study areas plus descriptions of Wi-Fi, security, and mess services.
                  </p>
                </div>
              </div>
              <div className="relative h-16 w-16 rounded-xl bg-muted flex items-center justify-center shrink-0 shadow-sm border border-border/50">
                <Utensils className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </div>

            <div className="flex items-center justify-between group cursor-pointer py-6 border-b border-border hover:bg-muted/10 transition-colors">
              <div className="flex gap-6 max-w-sm">
                <span className="text-xl font-black text-foreground/20">3</span>
                <div>
                  <h3 className="text-lg font-black text-foreground mb-1">Set terms and publish</h3>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                    Choose student-friendly pricing, verify your documents, and launch your listing.
                  </p>
                </div>
              </div>
              <div className="relative h-16 w-16 rounded-xl bg-muted flex items-center justify-center shrink-0 shadow-sm border border-border/50">
                <ShieldCheck className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="h-24 fixed bottom-0 w-full bg-white border-t border-border flex items-center px-6 lg:px-12 z-50">
        <div className="container max-w-[1120px] mx-auto flex items-center justify-end">
          <Link href="/become-a-host/about-your-place">
            <Button className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-8 rounded-xl shadow-lg transition-all active:scale-[0.98]">
              Get started
            </Button>
          </Link>
        </div>
      </footer>
    </div>
  )
}
