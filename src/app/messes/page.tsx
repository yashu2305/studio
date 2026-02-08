"use client"

import * as React from "react"
import Image from "next/image"
import {
  Search,
  Star,
  Heart,
  MessageCircle,
  Utensils,
  Loader2,
  MapPin,
  AlertTriangle,
  Info,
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { GoogleMap, LoadScript, Marker, InfoWindow } from "@react-google-maps/api"
import { messes as localMesses } from "@/lib/data"
import type { Mess } from "@/lib/types"

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.5rem',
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
      <span className="ml-2 text-xs text-muted-foreground">({rating?.toFixed(1)})</span>
    </div>
  )
}

function ContactOwnerDialog({ messName }: { messName: string }) {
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

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border">
      <CardHeader className="p-0 relative">
        <Image
          src={mess.imageUrl}
          alt={mess.name}
          width={400}
          height={250}
          className="w-full h-48 object-cover"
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
        <CardDescription className="text-sm mb-2 flex items-center gap-1">
          <MapPin className="h-4 w-4"/> {mess.distance}km away
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={mess.rating} />
          <Badge variant="outline">{mess.type}</Badge>
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-orange-600" />
            <span>Daily Meals</span>
          </div>
          <span className="font-bold text-primary">₹{mess.price}/mo</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog messName={mess.name} />
        <Button size="sm">Subscribe</Button>
      </CardFooter>
    </Card>
  )
}

function GoogleMessCard({ mess }: { mess: google.maps.places.PlaceResult }) {
  const [isFavorited, setIsFavorited] = React.useState(false)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border">
      <CardHeader className="p-0 relative">
        <div className="w-full h-48 bg-muted flex items-center justify-center">
            <Image
                src="https://placehold.co/400x250/FFFFFF/64748b.png?text=Demo+Mess"
                alt={mess.name || "Mess image"}
                width={400}
                height={250}
                className="w-full h-48 object-cover"
            />
        </div>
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
        <CardDescription className="text-sm mb-2 flex items-center gap-1">
          <MapPin className="h-4 w-4"/> {mess.vicinity}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          {mess.rating && <StarRating rating={mess.rating} />}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Utensils className="w-4 h-4 text-orange-600" />
          <span>Restaurant / Mess Service</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog messName={mess.name!} />
        <Button size="sm">Subscribe</Button>
      </CardFooter>
    </Card>
  )
}

const libraries: "places"[] = ["places"];

export default function MessSearchPage() {
    const [searchTerm, setSearchTerm] = React.useState("");
    const [googleMesses, setGoogleMesses] = React.useState<google.maps.places.PlaceResult[]>([]);
    const [filteredLocalMesses, setFilteredLocalMesses] = React.useState<Mess[]>(localMesses);
    const [map, setMap] = React.useState<google.maps.Map | null>(null);
    const [center] = React.useState({ lat: 21.1458, lng: 79.0882 });
    const [loading, setLoading] = React.useState(false);
    const [loadError, setLoadError] = React.useState<string | null>(null);
    const [selectedPlace, setSelectedPlace] = React.useState<google.maps.places.PlaceResult | null>(null);
  
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const onMapLoad = React.useCallback(function callback(map: google.maps.Map) {
      setMap(map);
    }, []);
  
    const performSearch = React.useCallback(() => {
      // Local search
      const lowerSearch = searchTerm.toLowerCase();
      const filtered = localMesses.filter(m => 
        m.name.toLowerCase().includes(lowerSearch)
      );
      setFilteredLocalMesses(filtered);

      // Google search
      if (!map || !searchTerm) return;
      setLoading(true);
      
      const request = {
          query: `mess services in ${searchTerm} Nagpur`,
          fields: ['name', 'geometry', 'rating', 'vicinity', 'photos', 'place_id'],
      };
  
      const service = new google.maps.places.PlacesService(map);
      service.textSearch(request, (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
              setGoogleMesses(results);
              if (results[0]?.geometry?.location) {
                  map.panTo(results[0].geometry.location);
              }
          } else {
              setGoogleMesses([]);
          }
          setLoading(false);
      });
    }, [map, searchTerm]);
  
    const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      performSearch();
    };

  return (
     <LoadScript
        googleMapsApiKey={apiKey || ""}
        libraries={libraries}
        onError={() => setLoadError("ProjectDeniedMapError")}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 h-[calc(100vh-60px)]">
        <div className="flex flex-col border-r bg-background">
            <header className="bg-card border-b p-6">
                <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your Daily Meals</h1>
                <p className="text-muted-foreground mt-2 text-sm">Search for mess and tiffin services near you.</p>

                <form onSubmit={handleSearch} className="mt-6 flex gap-2 items-end">
                    <div className="relative flex-grow">
                        <Label htmlFor="mess-search" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Location or Mess Name</Label>
                        <Input 
                            id="mess-search" 
                            type="text" 
                            placeholder="e.g., 'Dharampeth' or 'Nagpur Tiffins'" 
                            className="pl-10" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-[-2px] h-5 w-5 text-muted-foreground" />
                    </div>
                    <Button type="submit" disabled={loading} size="icon" className="h-10 w-10">
                        {loading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Search className="h-4 w-4"/>}
                    </Button>
                </form>
            </header>

            <main className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Local Recommended Messes */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-headline font-semibold">Recommended Services</h2>
                        <Badge variant="secondary">Local Data</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredLocalMesses.map((mess) => (
                            <LocalMessCard key={mess.id} mess={mess} />
                        ))}
                    </div>
                </section>

                {/* Google Results */}
                <section className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-headline font-semibold">Nearby Places (Live)</h2>
                        <Badge variant="outline">Google Maps</Badge>
                    </div>

                    {loadError === "ProjectDeniedMapError" ? (
                        <Alert className="bg-muted/50 border-dashed">
                            <Info className="h-4 w-4" />
                            <AlertTitle>Live Search Unavailable</AlertTitle>
                            <AlertDescription className="text-xs mt-1">
                                Maps API is not configured. Showing local recommendations only.
                            </AlertDescription>
                        </Alert>
                    ) : loading ? (
                        <div className="flex items-center justify-center py-10">
                            <Loader2 className="h-10 w-10 text-primary animate-spin" />
                        </div>
                    ) : googleMesses.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {googleMesses.map((mess) => (
                                <GoogleMessCard key={mess.place_id} mess={mess} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-10 border rounded-lg border-dashed">
                            No additional live results found for "{searchTerm}".
                        </p>
                    )}
                </section>
            </main>
        </div>
        
        <div className="hidden lg:block h-full w-full bg-muted/30 relative">
            {(!apiKey || loadError === "ProjectDeniedMapError") && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/50 backdrop-blur-sm z-10">
                    <div className="max-w-md p-6 bg-background rounded-lg shadow-lg border text-center">
                        <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
                        <h3 className="text-lg font-bold mb-2">Map Interface Disabled</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Live map search is currently unavailable. Please refer to your README.md for troubleshooting steps.
                        </p>
                        <Button variant="outline" onClick={() => window.location.reload()}>Retry Page</Button>
                    </div>
                </div>
            )}
            {apiKey && (
                <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={center}
                    zoom={12}
                    onLoad={onMapLoad}
                    options={{
                        styles: [
                            { "featureType": "all", "elementType": "all", "stylers": [{ "saturation": -100 }, { "gamma": 0.5 }] }
                        ]
                    }}
                >
                    {googleMesses.map(place => (
                        <Marker 
                            key={place.place_id} 
                            position={place.geometry!.location!}
                            onClick={() => setSelectedPlace(place)}
                        />
                    ))}

                    {selectedPlace && (
                        <InfoWindow
                            position={selectedPlace.geometry!.location!}
                            onCloseClick={() => setSelectedPlace(null)}
                        >
                            <div className="p-2 min-w-[150px] text-foreground">
                                <h4 className="font-bold text-sm mb-1">{selectedPlace.name}</h4>
                                <p className="text-xs text-muted-foreground mb-2">{selectedPlace.vicinity}</p>
                                {selectedPlace.rating && <StarRating rating={selectedPlace.rating} />}
                            </div>
                        </InfoWindow>
                    )}
                </GoogleMap>
            )}
        </div>
      </div>
    </LoadScript>
  )
}
