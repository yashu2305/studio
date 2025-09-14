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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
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
import type { Hostel } from "@/lib/types"
import { hostels as allHostels } from "@/lib/data"

function StarRating({ rating, totalStars = 5 }: { rating: number; totalStars?: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: totalStars }, (_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
          }`}
        />
      ))}
    </div>
  )
}

function ContactOwnerDialog({ hostelName }: { hostelName: string }) {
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
              defaultValue={`I'm interested in ${hostelName}!`}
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

function HostelCard({ hostel }: { hostel: Hostel }) {
  const [isFavorited, setIsFavorited] = React.useState(hostel.isFavorited)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl">
      <CardHeader className="p-0 relative">
        <Image
          src={hostel.imageUrl}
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
        {hostel.mess && (
            <Badge className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/50 text-white">
                <Utensils className="h-3 w-3"/>
                Mess Available
            </Badge>
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-headline mb-1">{hostel.name}</CardTitle>
          <Badge variant="outline" className="flex items-center gap-1 border-green-500 bg-green-50 text-green-700">
            <Shield className="h-3 w-3" />
            {hostel.safetyScore}/10
          </Badge>
        </div>
        <CardDescription className="flex items-center text-sm gap-1 mb-2">
          <MapPin className="w-4 h-4" /> {hostel.area}, {hostel.city}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={hostel.rating} />
          <p className="text-lg font-semibold font-headline text-primary">
            ₹{hostel.price}
            <span className="text-xs font-body text-muted-foreground font-normal">/month</span>
          </p>
        </div>
        <div className="flex items-center text-sm text-muted-foreground gap-4">
          <div className="flex items-center gap-1">
            <BedDouble className="w-4 h-4" />
            <span>{hostel.type}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>For {hostel.gender}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog hostelName={hostel.name} />
        <Button size="sm">View Details</Button>
      </CardFooter>
    </Card>
  )
}

export default function AccommodationSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [priceRange, setPriceRange] = React.useState([20000]);
  const [gender, setGender] = React.useState("any");
  const [messIncluded, setMessIncluded] = React.useState(false);
  const [filteredHostels, setFilteredHostels] = React.useState(allHostels);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const hostels = allHostels.filter(hostel => {
          const searchTermLower = searchTerm.toLowerCase();
          const matchesSearchTerm = searchTermLower === '' || 
              hostel.name.toLowerCase().includes(searchTermLower) ||
              hostel.city.toLowerCase().includes(searchTermLower) ||
              hostel.area.toLowerCase().includes(searchTermLower);

          const matchesPrice = hostel.price <= priceRange[0];
          const matchesGender = gender === 'any' || hostel.gender.toLowerCase() === gender;
          const matchesMess = !messIncluded || hostel.mess;

          return matchesSearchTerm && matchesPrice && matchesGender && matchesMess;
      });
      setFilteredHostels(hostels);
    }, 300); // Debounce search
    
    return () => clearTimeout(timer);
  }, [searchTerm, priceRange, gender, messIncluded]);

  return (
    <div className="w-full">
      <header className="bg-card border-b p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your New Nest</h1>
        <p className="text-muted-foreground mt-2">Search for hostels and PGs in your desired city.</p>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="relative col-span-1 md:col-span-2 lg:col-span-1">
            <Label htmlFor="city-search">City, Area, or Hostel Name</Label>
            <Input 
              id="city-search" 
              type="text" 
              placeholder="e.g., 'Nagpur' or 'Shanti Niketan'" 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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

          <div>
            <Label>Gender</Label>
            <RadioGroup value={gender} onValueChange={setGender} className="flex items-center gap-4 mt-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="any" id="r-any" />
                <Label htmlFor="r-any">Any</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="male" id="r-male" />
                <Label htmlFor="r-male">Male</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="female" id="r-female" />
                <Label htmlFor="r-female">Female</Label>
              </div>
            </RadioGroup>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="mess" checked={messIncluded} onCheckedChange={(checked) => setMessIncluded(Boolean(checked))} />
            <Label htmlFor="mess" className="font-medium">Mess Included</Label>
          </div>
        </div>
      </header>
      
      <main className="p-6 md:p-8">
        <h2 className="text-2xl font-headline font-semibold mb-4">
          Showing {filteredHostels.length} Results
        </h2>
        {filteredHostels.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredHostels.map((hostel) => (
              <HostelCard key={hostel.id} hostel={hostel} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
            <Search className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No Accommodation Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your search filters to find what you're looking for.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
