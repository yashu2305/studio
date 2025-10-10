
"use client"

import * as React from "react"
import Image from "next/image"
import {
  Search,
  Star,
  Heart,
  MessageCircle,
  Utensils,
  Vegan,
  Drumstick,
  Loader2,
  Sparkles,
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
import { Slider } from "@/components/ui/slider"
import { searchNearby } from "@/ai/flows/nearby-search"
import { Separator } from "@/components/ui/separator"
import { useInquiries } from "@/context/inquiry-context"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "@/components/ui/textarea"

const amenityIcons: { [key: string]: React.ElementType } = {
    default: Sparkles,
    'hygienic kitchen': Utensils,
    'daily menu': Utensils,
    'pure veg': Vegan,
    'authentic spices': Sparkles,
    'non-veg': Drumstick,
    'tiffin service': Utensils,
    'homely food': Utensils,
    'veg and non-veg': Utensils,
    'subscription available': Utensils,
};

function StarRating({ rating, totalStars = 5 }: { rating: number; totalStars?: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: totalStars }, (_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
          }`}
        />
      ))}
    </div>
  )
}

function ContactOwnerDialog({ messName }: { messName: string }) {
    const [message, setMessage] = React.useState(`I'm interested in ${messName}!`);
    const { addInquiry } = useInquiries();
    const { toast } = useToast();

    const handleSubmit = () => {
        addInquiry({
        name: 'Current Student', // In a real app, this would be the logged-in user's name
        message: message,
        time: 'Just now',
        hostel: messName,
        });
        toast({
        title: "Inquiry Sent!",
        description: `Your message about ${messName} has been sent to the owner.`,
        });
    };

    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <MessageCircle className="mr-2 h-4 w-4" />
            Contact Owner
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
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="col-span-3 min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="submit" onClick={handleSubmit}>Send Message</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

function MessDetailsDialog({ mess }: { mess: any }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm">View Details</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{mess.name}</DialogTitle>
                    <DialogDescription>{mess.address}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <h3 className="font-semibold text-lg">What this place offers</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         {mess.amenities?.map((amenity: string) => {
                             const Icon = amenityIcons[amenity.toLowerCase()] || amenityIcons.default;
                             return (
                                <div key={amenity} className="flex items-center gap-3">
                                    <Icon className="h-5 w-5 text-muted-foreground" />
                                    <span>{amenity}</span>
                                </div>
                             )
                         })}
                     </div>
                     <Separator />
                     <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Price</span>
                            <span className="font-medium">₹{mess.price}/month</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Rating</span>
                            <div className="flex items-center">
                                <StarRating rating={mess.rating} />
                                <span className="ml-2">{mess.rating.toFixed(1)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function MessCard({ mess }: { mess: any }) {
  const [isFavorited, setIsFavorited] = React.useState(false)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl">
      <CardHeader className="p-0 relative">
        <Image
          src={`https://picsum.photos/seed/${mess.name}/400/250`}
          alt={mess.name}
          width={400}
          height={250}
          className="w-full h-48 object-cover"
          data-ai-hint="indian food"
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
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline mb-1">{mess.name}</CardTitle>
        <CardDescription className="text-sm mb-2">
          {mess.address}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={mess.rating} />
          <p className="text-lg font-semibold font-headline text-primary">
            ₹{mess.price}
            <span className="text-xs font-body text-muted-foreground font-normal">/month</span>
          </p>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog messName={mess.name} />
        <MessDetailsDialog mess={mess} />
      </CardFooter>
    </Card>
  )
}

export default function MessSearchPage() {
    const [messes, setMesses] = React.useState<any[]>([]);
    const [searchTerm, setSearchTerm] = React.useState("messes near VNIT");
    const [price, setPrice] = React.useState([5000]);
    const [rating, setRating] = React.useState(0);
    const [isLoading, setIsLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const handleSearch = React.useCallback(async () => {
      setIsLoading(true);
      setError(null);
      try {
          const result = await searchNearby({ query: searchTerm });
          const messes = result.places
              .filter(p => p.type === 'mess')
              .filter(p => (p.price || 0) <= price[0])
              .filter(p => p.rating >= rating);
          setMesses(messes);
      } catch (e) {
          setError("Failed to fetch results. Please try again.");
          console.error(e);
      } finally {
          setIsLoading(false);
      }
    }, [searchTerm, price, rating]);

    // Initial search on component load
    React.useEffect(() => {
        handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

  return (
    <div className="w-full">
      <header className="bg-card border-b p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your Daily Meals</h1>
        <p className="text-muted-foreground mt-2">Search for mess and tiffin services near you.</p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="relative col-span-1 md:col-span-2">
              <Label htmlFor="mess-search">Search Query</Label>
              <Input
                id="mess-search"
                type="text"
                placeholder="e.g., 'messes near VNIT'"
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-[-2px] h-5 w-5 text-muted-foreground" />
            </div>

            <div>
              <Label>Max Price: <span className="font-bold text-primary">₹{price[0]}</span></Label>
              <Slider
                value={price}
                max={10000}
                step={500}
                onValueChange={setPrice}
              />
            </div>
            
            <Button className="w-full" onClick={handleSearch} disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin mr-2"/> : <Search className="mr-2 h-4 w-4" />}
                Search Messes
            </Button>
        </div>
      </header>

      <main className="p-6 md:p-8">
        {isLoading ? (
            <div className="text-center py-16">
                <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                <h3 className="mt-4 text-lg font-semibold">Searching...</h3>
            </div>
        ) : error ? (
            <div className="text-center py-16 text-red-500">
                <h3 className="mt-4 text-lg font-semibold">An Error Occurred</h3>
                <p className="mt-1 text-sm">{error}</p>
            </div>
        ) : (
          <>
            <h2 className="text-2xl font-headline font-semibold mb-4">
              Showing {messes.length} Results
            </h2>
            {messes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {messes.map((mess) => (
                    <MessCard key={mess.name} mess={mess} />
                ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
                    <Search className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No Messes Found</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Try adjusting your search query to find what you're looking for.
                    </p>
                </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
