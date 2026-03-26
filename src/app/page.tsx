"use client"

import Link from "next/link"
import * as React from "react"
import { ChevronRight, Star, Heart, ArrowRight, Globe, Check } from "lucide-react"
import Image from "next/image"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { hostels as localHostels } from "@/lib/data"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, limit } from "firebase/firestore"
import { Hostel } from "@/lib/types"
import { useLanguage } from "@/components/language-provider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu"

export default function WelcomePage() {
  const db = useFirestore()
  const { language, setLanguage, t } = useLanguage()

  const hostelsQuery = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "hostels"), limit(20))
  }, [db])

  const { data: dbHostels } = useCollection<Hostel>(hostelsQuery)

  const displayHostels = React.useMemo(() => {
    const combined = [...(dbHostels || []), ...localHostels]
    return combined.slice(0, 20)
  }, [dbHostels])

  const getSafeImage = (url?: string) => {
    if (!url || url.includes('cloudinary.com') || url === "" || !url.startsWith('http')) {
      return "https://placehold.co/600x400?text=Student+Nest";
    }
    return url;
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-6 lg:px-20 py-12">
        {/* Hero Concept */}
        <section className="mb-20 text-center space-y-6">
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-foreground leading-[1.1]">
                {t("welcome_title")}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
                {t("welcome_desc")}
            </p>
            <div className="pt-4">
                <Button asChild size="lg" className="h-14 px-10 rounded-2xl font-black text-lg shadow-xl shadow-primary/20">
                    <Link href="/hostel-search">{t("get_started")}</Link>
                </Button>
            </div>
        </section>

        {/* Popular Listings Section */}
        <section className="animate-in fade-in slide-in-from-bottom-2 duration-500 mb-20">
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 text-foreground mb-8">
            {t("popular_nagpur")} <ChevronRight className="h-5 w-5 mt-1" />
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
          {displayHostels.map((hostel) => {
              const displayId = hostel.id || hostel.name;
              const rawImage = hostel.photos?.[0] || hostel.imageUrl;
              const mainImage = getSafeImage(rawImage);
              
              return (
                  <Link key={String(displayId)} href={`/hostels/${displayId}`} className="group cursor-pointer">
                      <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-muted border-none shadow-none flex items-center justify-center">
                          <Image 
                            src={mainImage} 
                            alt={hostel.name} 
                            fill 
                            className="object-cover group-hover:scale-110 transition-transform duration-700" 
                            data-ai-hint="hostel visuals" 
                          />
                          <div className="absolute top-3 left-3">
                              <Badge className="bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">{t("guest_favourite")}</Badge>
                          </div>
                          <button className="absolute top-3 right-3 text-white drop-shadow-lg" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                              <Heart className={`h-6 w-6 stroke-[2px] ${hostel.isFavorited ? 'fill-primary stroke-primary' : 'fill-black/20'}`} />
                          </button>
                      </div>
                      <div className="flex justify-between items-start">
                          <h3 className="font-bold text-sm truncate pr-2 text-foreground">{hostel.name}</h3>
                          <div className="flex items-center gap-1 shrink-0">
                              <Star className="h-3 w-3 fill-foreground" />
                              <span className="text-xs font-medium">{hostel.rating || 5.0}</span>
                          </div>
                      </div>
                      <p className="text-sm text-muted-foreground font-medium">{hostel.area || 'Nagpur'}</p>
                      <p className="text-sm mt-1 text-foreground">
                          <span className="font-black">₹{hostel.price.toLocaleString()}</span>
                          <span className="text-muted-foreground font-medium"> / month</span>
                      </p>
                  </Link>
              )
          })}
          </div>
        </section>

        {/* Become a Host CTA Section */}
        <section className="mb-20">
            <div className="relative rounded-[2.5rem] bg-foreground text-background overflow-hidden p-8 md:p-16 lg:p-20 flex flex-col md:flex-row items-center justify-between gap-12 group">
                <div className="relative z-10 max-w-xl text-center md:text-left space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-widest">
                        Hosting opportunities
                    </div>
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
                        {t("hosting_title")}
                    </h2>
                    <p className="text-lg opacity-70 font-medium leading-relaxed">
                        {t("hosting_desc")}
                    </p>
                    <div className="pt-4">
                        <Button asChild size="lg" className="bg-white text-foreground hover:bg-white/90 font-black rounded-2xl h-14 px-10 text-lg shadow-2xl transition-all hover:scale-[1.02] active:scale-[0.98]">
                            <Link href="/become-a-host">{t("try_hosting")} <ArrowRight className="ml-2 h-5 w-5" /></Link>
                        </Button>
                    </div>
                </div>
                
                <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto h-full min-h-[300px] hidden md:block">
                    <div className="absolute inset-0 bg-primary/10 rounded-[3rem] -rotate-6 scale-90 group-hover:rotate-0 group-hover:scale-95 transition-transform duration-1000" />
                    <div className="absolute inset-0 bg-white/5 rounded-[3rem] rotate-3 scale-95" />
                    <div className="absolute inset-0 flex items-center justify-center p-12">
                        <div className="w-full h-full relative rounded-3xl overflow-hidden border-4 border-white/10">
                            <Image 
                                src="https://picsum.photos/seed/host/800/600" 
                                alt="Happy Host" 
                                fill 
                                className="object-cover opacity-80"
                                data-ai-hint="happy person"
                            />
                        </div>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-muted/30 border-t py-12">
          <div className="container mx-auto px-6 lg:px-20 grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="space-y-4">
                  <h4 className="font-black text-xs uppercase tracking-widest">Support</h4>
                  <ul className="space-y-2 text-sm font-medium text-muted-foreground">
                      <li><Link href="#" className="hover:underline">Help Centre</Link></li>
                      <li><Link href="#" className="hover:underline">AirCover</Link></li>
                      <li><Link href="#" className="hover:underline">Anti-discrimination</Link></li>
                      <li><Link href="#" className="hover:underline">Disability support</Link></li>
                  </ul>
              </div>
              <div className="space-y-4">
                  <h4 className="font-black text-xs uppercase tracking-widest">Hosting</h4>
                  <ul className="space-y-2 text-sm font-medium text-muted-foreground">
                      <li><Link href="/become-a-host" className="hover:underline">Nest your home</Link></li>
                      <li><Link href="#" className="hover:underline">Hosting resources</Link></li>
                      <li><Link href="#" className="hover:underline">Community forum</Link></li>
                      <li><Link href="#" className="hover:underline">Hosting responsibly</Link></li>
                  </ul>
              </div>
              <div className="space-y-4">
                  <h4 className="font-black text-xs uppercase tracking-widest">Nest Easy</h4>
                  <ul className="space-y-2 text-sm font-medium text-muted-foreground">
                      <li><Link href="#" className="hover:underline">Newsroom</Link></li>
                      <li><Link href="#" className="hover:underline">New features</Link></li>
                      <li><Link href="#" className="hover:underline">Careers</Link></li>
                      <li><Link href="#" className="hover:underline">Investors</Link></li>
                  </ul>
              </div>
              <div className="space-y-6">
                  <h4 className="font-black text-xs uppercase tracking-widest">Connect</h4>
                  <p className="text-sm text-muted-foreground">The student relocation platform for Nagpur's academic community.</p>
                  <div className="flex gap-4">
                      {/* Social Icons Placeholder */}
                      <div className="h-8 w-8 rounded-full bg-muted" />
                      <div className="h-8 w-8 rounded-full bg-muted" />
                      <div className="h-8 w-8 rounded-full bg-muted" />
                  </div>
              </div>
          </div>
          <div className="container mx-auto px-6 lg:px-20 mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-muted-foreground">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <p>© 2024 Nest Easy Inc. · Privacy · Terms · Sitemap</p>
              </div>
              <div className="flex gap-6 font-bold text-foreground">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 hover:underline focus:outline-none">
                        <Globe className="h-4 w-4" />
                        <span>{language === 'en' ? 'English (IN)' : language === 'hi' ? 'हिन्दी (IN)' : 'मराठी (IN)'}</span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuContent align="end" className="rounded-2xl p-2 shadow-2xl w-52 border border-border/50 bg-white animate-in slide-in-from-bottom-2 duration-200 z-[110]">
                        <div className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Select Language</div>
                        <DropdownMenuItem onClick={() => setLanguage("en")} className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer focus:bg-primary/5 focus:text-primary mb-1">
                          <span className={language === 'en' ? 'font-black' : 'font-medium'}>English</span>
                          {language === 'en' && <Check className="h-4 w-4 text-primary" />}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLanguage("hi")} className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer focus:bg-primary/5 focus:text-primary mb-1">
                          <span className={language === 'hi' ? 'font-black' : 'font-medium'}>हिन्दी</span>
                          {language === 'hi' && <Check className="h-4 w-4 text-primary" />}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLanguage("mr")} className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer focus:bg-primary/5 focus:text-primary">
                          <span className={language === 'mr' ? 'font-black' : 'font-medium'}>मराठी</span>
                          {language === 'mr' && <Check className="h-4 w-4 text-primary" />}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenuPortal>
                  </DropdownMenu>
                  <span>INR</span>
              </div>
          </div>
      </footer>
    </div>
  )
}
