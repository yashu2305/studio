"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Star,
  Heart,
  MessageCircle,
  Utensils,
  Loader2,
  MapPin,
  Soup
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
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { messes as localMesses } from "@/lib/data"
import type { Mess } from "@/lib/types"
import { useRouter } from "next/navigation"
import { useUser } from "@/firebase"
import { useToast } from "@/hooks/use-toast"
import { SiteHeader } from "@/components/site-header"
import placeholders from "@/app/lib/placeholder-images.json"

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-2 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
    </div>
  )
}

function ContactOwnerDialog({ messName }: { messName: string }) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <MessageCircle className="mr-2 h-4 w-4" />
            Contact
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Contact owner of {messName}</DialogTitle>
            <DialogDescription>
              Fill out the form below to send a message to the mess owner.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input id="name" defaultValue="Your Name" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="message" className="text-right">
                Message
              </Label>
              <Input
                id="message"
                defaultValue={`I'm interested in ${messName}!`}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="submit">Send Message</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

function LocalMessCard({ mess }: { mess: Mess }) {
  const [isFavorited, setIsFavorited] = React.useState(mess.isFavorited)
  const router = useRouter()
  const { user } = useUser()
  const { toast } = useToast()

  const handleSubscribe = () => {
    if (!user) {
        toast({ title: "Sign in required", description: "Please log in to subscribe to a mess." })
        router.push("/login")
        return
    }
    router.push(`/subscribe-mess/${mess.id}`)
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border bg-card group">
      <CardHeader className="p-0 relative h-48 bg-muted flex items-center justify-center">
        <Image 
            src={mess.imageUrl || placeholders.mess.src} 
            alt={mess.name} 
            fill 
            className="object-cover group-hover:scale-110 transition-transform duration-500" 
            data-ai-hint="demo image"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-3 right-3 rounded-full h-8 w-8 bg-white/80 backdrop-blur-sm"
          onClick={() => setIsFavorited(!isFavorited)}
        >
          <Heart
            className={`w-4 h-4 transition-all ${
              isFavorited ? "text-red-500 fill-red-500" : "text-gray-500"
            }`}
          />
        </Button>
      </CardHeader>
      <CardContent className="p-5 flex-grow">
        <CardTitle className="text-lg font-headline font-black mb-1 text-primary truncate">{mess.name}</CardTitle>
        <CardDescription className="text-xs mb-4 flex items-center gap-1">
          <MapPin className="h-3 w-3 text-primary"/> {mess.distance}km away
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={mess.rating} />
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 font-black text-[9px] uppercase h-5 px-2">{mess.type}</Badge>
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground bg-muted/20 p-3 rounded-xl border border-primary/5">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-orange-600" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Monthly Plan</span>
          </div>
          <span className="font-black text-primary text-base tracking-tighter">₹{mess.price.toLocaleString()}</span>
        </div>
      </CardContent>
      <CardFooter className="p-5 pt-0 flex gap-3">
        <ContactOwnerDialog messName={mess.name} />
        <Button size="sm" className="flex-1 font-black shadow-sm" onClick={handleSubscribe}>Subscribe</Button>
      </CardFooter>
    </Card>
  )
}

export default function MessSearchPage() {
    const [filtered, setFiltered] = React.useState(localMesses);
    const [loading, setLoading] = React.useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-background">
        <SiteHeader />

        <main className="flex-1 p-8 md:p-12">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-3">
                        <Utensils className="h-5 w-5 text-primary" />
                        Showing {filtered.length} Services
                    </h2>
                </div>
                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
                    </div>
                ) : filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filtered.map((mess) => <LocalMessCard key={String(mess.id)} mess={mess} />)}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 bg-card rounded-3xl border-2 border-dashed border-primary/10 shadow-sm">
                        <p className="text-lg font-bold text-muted-foreground">No services found</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  )
}
