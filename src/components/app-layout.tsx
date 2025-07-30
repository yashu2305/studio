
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
  PanelLeft,
  Bird,
  LayoutDashboard,
  LogOut,
  Building,
  BarChart2,
  Settings,
  Shield,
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
import { cn } from "@/lib/utils"
import { auth } from "@/lib/firebase"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"

const studentMenuItems = [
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


function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()
  const [menuItems, setMenuItems] = React.useState(studentMenuItems);

  React.useEffect(() => {
    if (pathname.startsWith('/dashboard/owner')) {
        setMenuItems(ownerMenuItems);
    } else if (pathname.startsWith('/dashboard/admin')) {
        setMenuItems(adminMenuItems);
    } else {
        setMenuItems(studentMenuItems);
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
      router.push('/login');
    } catch (error) {
      toast({ variant: "destructive", title: "Logout Failed", description: "An error occurred while logging out." });
    }
  }

  if (pathname === '/login' || pathname === '/' || pathname === '/register') {
    return <>{children}</>
  }
  
  return (
      <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="shrink-0">
              <Bird className="h-5 w-5 text-primary" />
            </Button>
            <div className="flex flex-col">
              <h2 className="text-lg font-semibold font-headline">Student Nest</h2>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                 <Link href={item.href}>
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
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <SidebarTrigger className="md:hidden"/>
            <div className="flex gap-2">
                 <Button asChild variant={pathname.startsWith("/dashboard/student") ? "secondary" : "ghost"} size="sm">
                    <Link href="/dashboard/student">
                        <LayoutDashboard className="mr-2"/>
                        Student
                    </Link>
                </Button>
                 <Button asChild variant={pathname.startsWith("/dashboard/owner") ? "secondary" : "ghost"} size="sm">
                    <Link href="/dashboard/owner">
                        <LayoutDashboard className="mr-2"/>
                        Owner
                    </Link>
                </Button>
                 <Button asChild variant={pathname.startsWith("/dashboard/admin") ? "secondary" : "ghost"} size="sm">
                    <Link href="/dashboard/admin">
                        <LayoutDashboard className="mr-2"/>
                        Admin
                    </Link>
                </Button>
            </div>
            <div className="w-full flex-1">
              {/* Header content can go here, like a search bar or user menu */}
            </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}


export function AppLayout({ children }: { children: React.ReactNode }) {
  // We use a wrapper component that is a client component to avoid hydration errors.
  // The main layout can remain a server component.
  return <AppLayoutClient>{children}</AppLayoutClient>
}
