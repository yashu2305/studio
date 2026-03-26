"use client"

import Link from "next/link"
import * as React from "react"
import { useRouter, usePathname } from "next/navigation"
import { 
  Search, 
  Menu, 
  User as UserIcon, 
  Bird,
  Home as HomeIcon,
  Utensils,
  Briefcase,
  Globe,
  Check
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu"
import { useUser, useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/components/language-provider"

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useUser()
  const auth = useAuth()
  const { toast } = useToast()
  const { language, setLanguage, t } = useLanguage()

  const categories = [
    { icon: HomeIcon, label: t("hostel"), href: "/hostel-search", id: "Hostel" },
    { icon: Utensils, label: t("messes"), href: "/messes", id: "Messes" },
    { icon: Briefcase, label: t("services"), href: "/services", id: "Services" },
  ]

  const activeCategory = React.useMemo(() => {
    if (pathname.includes("/messes")) return "Messes"
    if (pathname.includes("/services")) return "Services"
    return "Hostel"
  }, [pathname])

  const handleCategoryClick = (cat: typeof categories[0]) => {
    router.push(cat.href)
  }

  const handleLogout = async () => {
    if (!auth) return
    try {
      await signOut(auth)
      toast({ title: "Logged Out" })
      router.push('/')
    } catch (error) {
      toast({ variant: "destructive", title: "Logout Failed" })
    }
  }

  const handleBecomeOwnerClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      router.push("/login?redirect=/become-a-host");
    }
  }

  return (
    <header className="sticky top-0 z-[100] w-full bg-white/95 backdrop-blur-md border-b shadow-sm">
      <div className="container mx-auto px-6 lg:px-20 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 text-primary group">
          <Bird className="h-8 w-8 stroke-[3px] group-hover:scale-110 transition-transform" />
          <h1 className="text-xl font-black tracking-tighter hidden md:block text-foreground uppercase">nesteasy</h1>
        </Link>

        <nav className="flex items-center gap-8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat)}
              className={`flex flex-col items-center gap-1.5 transition-all group relative pb-2 ${
                activeCategory === cat.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <cat.icon className="h-5 w-5" />
              <span className="text-xs font-bold tracking-tight">{cat.label}</span>
              {activeCategory === cat.id && (
                <div className="absolute -bottom-2 left-0 w-full h-[2px] bg-foreground" />
              )}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 hover:bg-muted transition-colors focus-visible:ring-0">
                <Globe className="h-5 w-5 text-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent align="end" className="rounded-2xl mt-2 p-2 shadow-2xl bg-white border border-border/50 w-52 animate-in fade-in zoom-in duration-200 z-[110]">
                <div className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Select Language</div>
                <DropdownMenuItem onClick={() => setLanguage("en")} className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer focus:bg-primary/5 focus:text-primary mb-1">
                  <span className={language === 'en' ? 'font-black' : 'font-medium'}>English (EN)</span>
                  {language === 'en' && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("hi")} className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer focus:bg-primary/5 focus:text-primary mb-1">
                  <span className={language === 'hi' ? 'font-black' : 'font-medium'}>हिन्दी (HI)</span>
                  {language === 'hi' && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("mr")} className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer focus:bg-primary/5 focus:text-primary">
                  <span className={language === 'mr' ? 'font-black' : 'font-medium'}>मराठी (MR)</span>
                  {language === 'mr' && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenu>

          <Link 
            href="/become-a-host" 
            onClick={handleBecomeOwnerClick}
            className="hidden lg:block text-sm font-bold hover:bg-muted px-4 py-3 rounded-full transition-colors text-foreground"
          >
            {t("become_owner")}
          </Link>
          
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-1.5 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-white">
                  <Menu className="h-4 w-4 text-foreground" />
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center overflow-hidden border border-primary/10">
                    <span className="text-xs font-black text-white">{user.displayName?.[0] || user.email?.[0] || 'U'}</span>
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-2xl mt-2 p-2 shadow-2xl bg-white border border-border/50 z-[110]">
                <DropdownMenuItem className="py-3 px-4 font-bold rounded-xl cursor-pointer" asChild>
                  <Link href="/dashboard/student">{t("my_tracker")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="py-3 px-4 font-medium rounded-xl cursor-pointer" onClick={handleLogout}>
                  {t("log_out")}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-2" />
                <DropdownMenuItem className="py-3 px-4 font-bold rounded-xl cursor-pointer" asChild>
                  <Link href="/become-a-host">{t("become_owner")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="py-3 px-4 font-medium rounded-xl cursor-pointer" asChild>
                  <Link href="#">{t("help_centre")}</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login" className="flex items-center gap-3 p-1.5 pl-3 border rounded-full hover:shadow-md transition-shadow cursor-pointer bg-white group">
              <Menu className="h-4 w-4 text-foreground" />
              <div className="h-8 w-8 rounded-full bg-muted-foreground flex items-center justify-center overflow-hidden border group-hover:bg-primary transition-colors">
                <UserIcon className="h-5 w-5 text-white" />
              </div>
            </Link>
          )}
        </div>
      </div>

      {(pathname === "/" || pathname === "/hostel-search" || pathname === "/messes") && (
        <div className="container mx-auto px-6 lg:px-20 pb-6 pt-2 flex justify-center">
          <Link href="/hostel-search" className="w-full max-w-3xl flex items-center border rounded-full shadow-md bg-white hover:bg-muted/30 transition-colors cursor-pointer group">
            <div className="flex-[1.5] px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">College / Area</p>
              <p className="text-sm text-foreground font-bold">VNIT, JIT, Dharampeth...</p>
              <p className="text-xs text-muted-foreground">Select near your campus</p>
            </div>
            <div className="flex-1 px-8 py-3.5 border-r group-hover:border-transparent text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">Academic Term</p>
              <p className="text-sm text-foreground font-bold">Move-in Month</p>
              <p className="text-xs text-muted-foreground">Select start date</p>
            </div>
            <div className="flex-1 px-8 py-3.5 flex items-center justify-between text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary">Lifestyle Needs</p>
                <p className="text-sm text-foreground font-bold">Beds, Mess & Roommates</p>
                <p className="text-xs text-muted-foreground">Customize your relocation</p>
              </div>
              <div className="bg-primary p-3 rounded-full text-white shadow-sm group-hover:scale-105 transition-transform">
                <Search className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      )}
    </header>
  )
}
