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
  Bird,
  LayoutDashboard,
  LogOut,
  Building,
  BarChart2,
  Settings,
  Shield,
  Loader2,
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
import { useUser, useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"

const studentMenuItems = [
  { href: "/dashboard/student", label: "Dashboard", icon: LayoutDashboard },
  { href: "/hostel-search", label: "Hostel Search", icon: Home },
  { href: "/messes", label: "Mess Search", icon: Utensils },
  { href: "/roommate-finder", label: "Roommate Match", icon: Users },
  { href: "/bundles", label: "Relocation Bundles", icon: Package },
  { href: "/favorites", label: "My Favorites", icon: Heart },
]

const ownerMenuItems = [
    { href: "/dashboard/owner", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/owner/listings", label: "My Listings", icon: Building },
    { href: "/dashboard/owner/analytics", label: "Analytics", icon: BarChart2 },
    { href: "/dashboard/owner/settings", label: "Settings", icon: Settings },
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
  const { user, loading } = useUser()
  const auth = useAuth()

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
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
      router.push('/login');
    } catch (error) {
      toast({ variant: "destructive", title: "Logout Failed", description: "An error occurred while logging out." });
    }
  }

  // List of paths that should NOT have the sidebar layout
  const isMinimalLayout = ['/login', '/', '/register'].includes(pathname) || 
                          pathname.startsWith('/become-a-host') || 
                          pathname.startsWith('/hostels/') || 
                          pathname.startsWith('/book/');

  if (isMinimalLayout) {
    return <>{children}</>
  }

  if (loading) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }
  
  return (
      <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="border-b p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Bird className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-lg font-semibold font-headline tracking-tight">Nest Easy</h2>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="p-2">
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.label}
                  className="transition-all duration-200"
                >
                  <Link href={item.href}>
                    <item.icon className={pathname === item.href ? "text-primary" : "text-muted-foreground"} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="border-t p-2">
          <SidebarMenu>
             <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} tooltip="Logout" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10">
                  <LogOut/>
                  <span className="font-medium">Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-background">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <SidebarTrigger className="md:hidden"/>
            <div className="w-full flex-1 flex items-center justify-end">
              {user && (
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold">{user.displayName || user.email}</p>
                        <p className="text-xs text-muted-foreground capitalize">Account Access</p>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-primary/10 border flex items-center justify-center font-bold text-primary text-xs uppercase">
                        {user.displayName?.[0] || user.email?.charAt(0) || 'U'}
                    </div>
                </div>
              )}
            </div>
        </header>
        <div className="p-0">
            {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
