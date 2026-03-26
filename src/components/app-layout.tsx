
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LogOut,
  Menu,
  X,
  Loader2,
  Bird
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useUser, useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { ModeToggle } from "./mode-toggle"

const studentMenuItems = [
  { href: "/dashboard/student", label: "Tracker" },
  { href: "/hostel-search", label: "Hostels" },
  { href: "/messes", label: "Messes" },
  { href: "/roommate-finder", label: "Match" },
  { href: "/bundles", label: "Bundles" },
  { href: "/favorites", label: "Favorites" },
]

const ownerMenuItems = [
    { href: "/dashboard/owner", label: "Hub" },
    { href: "/dashboard/owner/listings", label: "Listings" },
    { href: "/dashboard/owner/analytics", label: "Analytics" },
    { href: "/dashboard/owner/settings", label: "Settings" },
]

const adminMenuItems = [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/users", label: "Users" },
    { href: "/dashboard/admin/listings", label: "Listings" },
    { href: "/dashboard/admin/reports", label: "Reports" },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()
  const { user, isUserLoading: loading } = useUser()
  const auth = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

  const getMenuItems = () => {
    if (pathname.startsWith('/dashboard/owner')) {
        return ownerMenuItems;
    } else if (pathname.startsWith('/dashboard/admin')) {
        return adminMenuItems;
    } else {
        return studentMenuItems;
    }
  }

  const menuItems = getMenuItems();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({ title: "Logged Out" });
      router.push('/');
    } catch (error) {
      toast({ variant: "destructive", title: "Logout Failed" });
    }
  }

  const isPublicPage = [
    '/', 
    '/messes', 
    '/services', 
    '/hostel-search'
  ].includes(pathname) || 
  pathname.startsWith('/hostels/') || 
  pathname.startsWith('/subscribe-mess/');

  const isLoginRegister = ['/login', '/register'].includes(pathname);
  const isHostingFlow = pathname.startsWith('/become-a-host');

  if (isLoginRegister || isHostingFlow) {
    return <>{children}</>
  }

  if (isPublicPage) {
    return <>{children}</>
  }

  if (loading) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        </div>
    )
  }

  if (!user) {
    return <>{children}</>
  }
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-[100] w-full bg-background/80 backdrop-blur-md border-b border-border/50 h-20 flex items-center px-6 lg:px-20">
        <div className="container mx-auto max-w-[1280px] flex items-center justify-between w-full">
          
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-primary rounded-xl group-hover:scale-105 transition-transform">
              <Bird className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tighter text-foreground hidden sm:block">nesteasy</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-muted/30 p-1 rounded-2xl border border-border/40">
            {menuItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-200",
                  pathname === item.href 
                    ? "bg-card text-primary shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-card/50"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <ModeToggle />
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden lg:block">
                <p className="text-[10px] font-black uppercase tracking-widest text-foreground leading-none">
                  {user.displayName || user.email?.split('@')[0]}
                </p>
                <p className="text-[8px] font-bold text-primary uppercase mt-1">Verified Member</p>
              </div>
              <div className="h-10 w-10 rounded-full border-2 border-primary/10 flex items-center justify-center font-black text-primary text-sm uppercase bg-primary/5">
                {user.displayName?.[0] || user.email?.charAt(0) || 'U'}
              </div>
            </div>
            
            <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-xl">
              <LogOut className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" className="md:hidden rounded-xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[90] bg-background animate-in fade-in duration-300 pt-20">
          <nav className="flex flex-col p-8 gap-4">
            {menuItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "p-4 rounded-2xl text-lg font-black tracking-tight",
                  pathname === item.href ? "bg-primary text-white" : "bg-muted/20"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto max-w-[1280px]">
          {children}
        </div>
      </main>
    </div>
  )
}
