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

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"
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
} from "@/components/ui/dropdown-menu"

const studentMenuItems = [
  { href: "/hostel-search", label: "Hostel Search", icon: Home },
  { href: "/messes", label: "Mess Search", icon: Utensils },
  { href: "/roommate-finder", label: "Roommate Match", icon: Users },
  { href: "/bundles", label: "Relocation Bundles", icon: Package },
  { href: "/favorites", label: "My Favorites", icon: Heart },
]

const ownerMenuItems = [
    { href: "/dashboard/owner", label: "Overview" },
    { href: "/dashboard/owner/listings", label: "My Listings" },
    { href: "/dashboard/owner/analytics", label: "Analytics" },
]

const adminMenuItems = [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/listings", label: "Listings", icon: Building },
    { href: "/dashboard/admin/reports", label: "Reports", icon: Shield },
]


export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
      router.push('/login');
    } catch (error) {
      toast({ variant: "destructive", title: "Logout Failed", description: "An error occurred while logging out." });
    }
  }

  if (pathname === '/login' || pathname === '/') {
    return <>{children}</>
  }
  
  if (pathname.startsWith('/dashboard/owner')) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 w-full border-b bg-background">
            <div className="container flex h-16 items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-2">
                        <Logo />
                    </Link>
                    <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
                        {ownerMenuItems.map((item) => (
                           <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'transition-colors hover:text-foreground',
                                pathname === item.href ? 'text-foreground' : 'text-muted-foreground'
                            )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <Button onClick={handleLogout} variant="outline" size="sm" className="hidden md:flex">
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild className="md:hidden">
                            <Button variant="ghost" size="icon">
                                <Menu />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           {ownerMenuItems.map((item) => (
                                <DropdownMenuItem key={item.href} asChild>
                                     <Link href={item.href}>{item.label}</Link>
                                </DropdownMenuItem>
                            ))}
                            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    )
  }

  const menuItems = pathname.startsWith('/dashboard/admin') ? adminMenuItems : studentMenuItems;
  
  return (
    <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <Link href="/" className="flex items-center gap-2">
                <Logo />
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} passHref>
                    <SidebarMenuButton
                      isActive={pathname === item.href}
                      tooltip={item.label}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                  <SidebarMenuButton onClick={handleLogout} tooltip="Logout" className="w-full">
                    <LogOut/>
                    <span>Logout</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
              <SidebarTrigger/>
              <div className="w-full flex-1">
                {/* Header content can go here */}
              </div>
          </header>
          {children}
        </SidebarInset>
    </SidebarProvider>
  );
}
