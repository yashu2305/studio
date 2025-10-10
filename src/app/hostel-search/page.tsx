
"use client"

import * as React from "react"
import Image from "next/image"
import {
  Search,
  Star,
  Heart,
  MessageCircle,
  Shield,
  MapPin,
  BedDouble,
  Users,
  Utensils,
  Loader2,
  Wifi,
  Wind,
  Car,
  ArrowUpDown,
  Tv,
  WashingMachine,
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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { searchNearby } from "@/ai/flows/nearby-search"
import { Separator } from "@/components/ui/separator"
import { useInquiries } from "@/context/inquiry-context"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

const amenityIcons: { [key: string]: React.ElementType } = {
  default: Sparkles,
  wifi: Wifi,
  'washing machine': WashingMachine,
  'dedicated workspace': Tv,
  lift: ArrowUpDown,
  ac: Wind,
  parking: Car,
  'exterior security cameras': Shield,
  kitchen: Utensils,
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

function ContactOwnerDialog({ hostelName }: { hostelName: string }) {
  const [message, setMessage] = React.useState(`I'm interested in ${hostelName}!`);
  const { addInquiry } = useInquiries();
  const { toast } = useToast();

  const handleSubmit = () => {
    addInquiry({
      name: 'Current Student', // In a real app, this would be the logged-in user's name
      message: message,
      time: 'Just now',
      hostel: hostelName,
    });
    toast({
      title: "Inquiry Sent!",
      description: `Your message about ${hostelName} has been sent to the owner.`,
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
          <DialogTitle>Contact owner of {hostelName}</DialogTitle>
          <DialogDescription>
            Fill out the form below to send a message to the hostel owner.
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

function HostelDetailsDialog({ hostel }: { hostel: any }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm">View Details</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{hostel.name}</DialogTitle>
                    <DialogDescription>{hostel.address}</DialogDescription>
                </DialogHeader>
                 <div className="space-y-4 py-4">
                    <h3 className="font-semibold text-lg">What this place offers</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         {hostel.amenities?.map((amenity: string) => {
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
                            <span className="font-medium">₹{hostel.price}/month</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Rating</span>
                            <div className="flex items-center">
                                <StarRating rating={hostel.rating} />
                                <span className="ml-2">{hostel.rating.toFixed(1)}</span>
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

function HostelCard({ hostel }: { hostel: any }) {
  const [isFavorited, setIsFavorited] = React.useState(false)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl">
      <CardHeader className="p-0 relative">
        <Image
          src={`https://picsum.photos/seed/${hostel.name}/400/250`}
          alt={hostel.name}
          width={400}
          height={250}
          className="w-full h-48 object-cover"
          data-ai-hint="hostel room"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-3 right-3 rounded-full h-8 w-8 bg-white/80 backdrop-blur-sm"
          onClick={() => setIsFavorited(!isFavorited)}
          aria-label="Save to favorites"
        >
          <Heart
            className={`w-4 h-4 transition-all ${
              isFavorited ? "text-red-500 fill-red-500" : "text-gray-500"
            }`}
          />
        </Button>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-headline mb-1">{hostel.name}</CardTitle>
          <Badge variant="outline" className="flex items-center gap-1 border-green-500 bg-green-50 text-green-700">
            <Shield className="h-3 w-3" />
            {(hostel.rating * 2).toFixed(1)}/10
          </Badge>
        </div>
        <CardDescription className="flex items-center text-sm gap-1 mb-2">
          <MapPin className="w-4 h-4" /> {hostel.address}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={hostel.rating} />
          <p className="text-lg font-semibold font-headline text-primary">
            ₹{hostel.price}
            <span className="text-xs font-body text-muted-foreground font-normal">/month</span>
          </p>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog hostelName={hostel.name} />
        <HostelDetailsDialog hostel={hostel} />
      </CardFooter>
    </Card>
  )
}

export default function HostelSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("hostels in Nagpur");
  const [priceRange, setPriceRange] = React.useState([20000]);
  const [filteredHostels, setFilteredHostels] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSearch = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
        const result = await searchNearby({ query: searchTerm });
        const hostels = result.places
            .filter(p => p.type === 'hostel')
            .filter(p => (p.price || 0) <= priceRange[0]);
        setFilteredHostels(hostels);
    } catch (e) {
        setError("Failed to fetch results. Please try again.");
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  }, [searchTerm, priceRange]);

  // Initial search on component load
  React.useEffect(() => {
    handleSearch();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full">
      <header className="bg-card border-b p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Hostel Search</h1>
        <p className="text-muted-foreground mt-2">Search for hostels and PGs in your desired city.</p>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="relative col-span-1 md:col-span-2 lg:col-span-2">
            <Label htmlFor="city-search">Search Query</Label>
            <Input 
              id="city-search" 
              type="text" 
              placeholder="e.g., 'hostels in Nagpur'" 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-[-2px] h-5 w-5 text-muted-foreground" />
          </div>
          
          <div>
            <Label>Max Price: <span className="font-bold text-primary">₹{priceRange[0]}</span></Label>
            <Slider
              defaultValue={priceRange}
              max={20000}
              step={1000}
              onValueChange={setPriceRange}
            />
          </div>
          <Button onClick={handleSearch} disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="animate-spin mr-2"/> : <Search className="mr-2 h-4 w-4" />}
            Search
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
              Showing {filteredHostels.length} Results
            </h2>
            {filteredHostels.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredHostels.map((hostel) => (
                  <HostelCard key={hostel.name} hostel={hostel} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
                <Search className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Hostels Found</h3>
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
