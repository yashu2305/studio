"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Search,
  Star,
  Shield,
  Loader2,
  MapPin,
  Briefcase,
  Zap,
  Truck,
  WashingMachine,
  Sparkles,
  Wrench,
  Armchair,
  Bird
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { services as localServices } from "@/lib/data"
import type { RelocationService } from "@/lib/types"
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser } from "@/firebase"
import { useToast } from "@/hooks/use-toast"

const CategoryIcon = ({ category }: { category: RelocationService['category'] }) => {
    switch (category) {
        case 'Laundry': return <WashingMachine className="h-4 w-4" />;
        case 'Packers & Movers': return <Truck className="h-4 w-4" />;
        case 'Cleaning': return <Sparkles className="h-4 w-4" />;
        case 'Maintenance': return <Wrench className="h-4 w-4" />;
        case 'Furniture': return <Armchair className="h-4 w-4" />;
        default: return <Briefcase className="h-4 w-4" />;
    }
};

function ServiceCard({ service }: { service: RelocationService }) {
  const { user } = useUser()
  const { toast } = useToast()

  const handleAction = () => {
    if (!user) {
        toast({ title: "Sign in required", description: "Please log in to hire a service." })
        return
    }
    toast({ title: "Request Sent", description: `${service.name} will contact you shortly.` })
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border bg-card group">
      <CardHeader className="p-0 relative">
        <Image
          src={placeholderImages.community.src}
          alt={service.name}
          width={400}
          height={250}
          className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <Badge className="absolute top-3 left-3 bg-white/95 text-foreground font-black text-[10px] uppercase shadow-sm border-none py-1 px-2.5 rounded-sm">
            {service.category}
        </Badge>
      </CardHeader>
      <CardContent className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-1">
            <CardTitle className="text-lg font-headline font-black text-primary truncate pr-2">{service.name}</CardTitle>
            <div className="flex items-center gap-1 shrink-0 text-xs font-bold">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span>{service.rating.toFixed(1)}</span>
            </div>
        </div>
        <CardDescription className="text-xs mb-4 flex items-center gap-1">
          <MapPin className="h-3 w-3 text-primary"/> {service.area}, Nagpur
        </CardDescription>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground bg-muted/20 p-3 rounded-xl border border-primary/5">
          <div className="flex items-center gap-2">
            <CategoryIcon category={service.category} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Starting Price</span>
          </div>
          <span className="font-black text-primary text-base tracking-tighter">₹{service.price.toLocaleString()}</span>
        </div>
      </CardContent>
      <CardFooter className="p-5 pt-0">
        <Button size="sm" className="w-full font-black shadow-sm" onClick={handleAction}>Request Quote</Button>
      </CardFooter>
    </Card>
  )
}

export default function ServicesSearchPage() {
    const [searchTerm, setSearchTerm] = React.useState("");
    const [filtered, setFiltered] = React.useState(localServices);
    const [loading, setLoading] = React.useState(false);
    const { user } = useUser()

    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setTimeout(() => {
        const lower = searchTerm.toLowerCase();
        setFiltered(localServices.filter(s => 
            s.name.toLowerCase().includes(lower) || 
            s.category.toLowerCase().includes(lower) ||
            s.area.toLowerCase().includes(lower)
        ));
        setLoading(false);
      }, 300);
    };

  return (
    <div className="flex flex-col min-h-screen bg-background">
        <header className="p-8 md:p-12 border-b bg-card shadow-sm">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8">
                <div className="flex flex-col gap-4">
                    {/* Public branding for guests */}
                    {!user && (
                        <Link href="/" className="flex items-center gap-2 text-primary w-fit hover:opacity-80 transition-opacity mb-2">
                            <Bird className="h-6 w-6 stroke-[3px]" />
                            <span className="text-lg font-black tracking-tighter text-foreground uppercase">nesteasy</span>
                        </Link>
                    )}
                    <div className="space-y-1">
                        <h1 className="text-3xl md:text-4xl font-headline font-black text-primary tracking-tight">Essential Services</h1>
                        <p className="text-muted-foreground text-sm font-medium">Verified student services to simplify your move.</p>
                    </div>
                </div>
                <form onSubmit={handleSearch} className="relative w-full max-w-md">
                    <Input 
                        placeholder="Search laundry, movers, area..." 
                        className="pl-12 h-12 rounded-2xl border-primary/10 shadow-sm focus:ring-primary/20 bg-background" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </form>
            </div>
        </header>

        <main className="flex-1 p-8 md:p-12">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-3">
                        <Briefcase className="h-5 w-5 text-primary" />
                        Showing {filtered.length} Experts
                    </h2>
                </div>
                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                    </div>
                ) : filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filtered.map((service) => <ServiceCard key={service.id} service={service} />)}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 bg-card rounded-3xl border-2 border-dashed border-primary/10 shadow-sm">
                        <Search className="h-16 w-16 text-muted-foreground/20 mb-4" />
                        <p className="text-lg font-bold text-muted-foreground">No services found</p>
                        <p className="text-muted-foreground text-xs mt-1">Try searching for 'Laundry' or 'Movers'.</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  )
}