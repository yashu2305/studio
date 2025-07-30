"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  Utensils,
  Users,
  Package,
  Heart,
  PanelLeft,
  Bird,
  LogIn,
  LayoutDashboard,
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

const menuItems = [
  { href: "/hostel-search", label: "Hostel Search", icon: Home },
  { href: "/messes", label: "Mess Search", icon: Utensils },
  { href: "/roommate-finder", label: "Roommate Match", icon: Users },
  { href: "/bundles", label: "Relocation Bundles", icon: Package },
  { href: "/favorites", label: "My Favorites", icon: Heart },
]

function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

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
                <Link href={item.href} legacyBehavior passHref>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <a>
                      <item.icon />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
             <SidebarMenuItem>
                <Link href="/login">
                  <SidebarMenuButton tooltip="Login">
                    <LogIn/>
                    <span>Login</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <SidebarTrigger className="md:hidden"/>
            <Link href="/dashboard/student">
                <Button variant={pathname.startsWith("/dashboard") ? "secondary" : "ghost"} size="sm">
                    <LayoutDashboard className="mr-2"/>
                    Dashboard
                </Button>
            </Link>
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
