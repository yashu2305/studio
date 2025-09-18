
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Home,
  Utensils,
  Users,
  Package,
  Heart,
  LayoutDashboard,
  LogOut,
  Building,
  BarChart2,
  Shield,
  Menu,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { auth } from "@/lib/firebase"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"
import { Logo } from "./logo"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import placeholderImages from '@/lib/placeholder-images.json';

const studentMenuItems = [
  { href: "/hostel-search", label: "Hostel Search", icon: Home },
  { href: "/messes", label: "Mess Search", icon: Utensils },
  { href: "/roommate-finder", label: "Roommate Match", icon: Users },
  { href: "/bundles", label: "Relocation Bundles", icon: Package },
  { href: "/favorites", label: "My Favorites", icon: Heart },
  { href: "/dashboard/student", label: "Dashboard", icon: LayoutDashboard },
]

const ownerMenuItems = [
    { href: "/dashboard/owner", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/owner/listings", label: "My Listings", icon: Building },
    { href: "/dashboard/owner/analytics", label: "Analytics", icon: BarChart2 },
]

const adminMenuItems = [
    { href: "/dashboard/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/listings", label: "Listings", icon: Building },
    { href: "/dashboard/admin/reports", label: "Reports", icon: Shield },
]


export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()

  const getMenuItems = () => {
    if (pathname.startsWith('/dashboard/owner')) return ownerMenuItems;
    if (pathname.startsWith('/dashboard/admin')) return adminMenuItems;
    return studentMenuItems;
  }

  const getDashboardHome = () => {
    if (pathname.startsWith('/dashboard/owner')) return "/dashboard/owner";
    if (pathname.startsWith('/dashboard/admin')) return "/dashboard/admin";
    // Default to student dashboard for all other authenticated routes
    return "/dashboard/student";
  }

  const menuItems = getMenuItems();
  const currentDashboardHome = getDashboardHome();


  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
      router.push('/auth');
    } catch (error) {
      toast({ variant: "destructive", title: "Logout Failed", description: "An error occurred while logging out." });
    }
  }

  if (pathname === '/auth' || pathname === '/' || pathname === '/login') {
    return <>{children}</>
  }
  
  return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
            <div className="container flex h-16 items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href={currentDashboardHome} className="flex items-center gap-2">
                        <Logo />
                    </Link>
                    <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
                        {menuItems.map((item) => (
                           <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'transition-colors hover:text-foreground',
                                pathname.startsWith(item.href) ? 'text-foreground' : 'text-muted-foreground'
                            )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                <Avatar className="h-9 w-9">
                                <AvatarImage src={placeholderImages.avatars[7]} alt="Avatar" />
                                <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuItem onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Log out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild className="md:hidden">
                            <Button variant="ghost" size="icon">
                                <Menu />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           {menuItems.map((item) => (
                                <DropdownMenuItem key={item.href} asChild>
                                     <Link href={item.href}>{item.label}</Link>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
  )
}

    