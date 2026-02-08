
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
  Loader2,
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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { GoogleMap, LoadScript, Marker, InfoWindow } from "@react-google-maps/api"
import placeholderImages from "@/app/lib/placeholder-images.json"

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

function HostelCard({ hostel }: { hostel: google.maps.places.PlaceResult }) {
  const [isFavorited, setIsFavorited] = React.useState(false)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border">
      <CardHeader className="p-0 relative">
        <div className="w-full h-48 bg-muted flex items-center justify-center">
            <Image
                src={placeholderImages.hostel?.src || "https://placehold.co/400x250/FFFFFF/64748b.png?text=Hostel"}
                alt={hostel.name || "Hostel image"}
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
        <CardTitle className="text-lg font-headline mb-1">{hostel.name}</CardTitle>
        <CardDescription className="flex items-center text-sm gap-1 mb-2">
          <MapPin className="w-4 h-4" /> {hostel.vicinity}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          {hostel.rating && <StarRating rating={hostel.rating} />}
          <Badge variant="outline" className="flex items-center gap-1 border-green-500 bg-green-50 text-green-700">
            <Shield className="h-3 w-3" />
            {hostel.rating?.toFixed(1) || 'N/A'}
          </Badge>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog hostelName={hostel.name!} />
        <Button size="sm">View Details</Button>
      </CardFooter>
    </Card>
  )
}

const libraries: "places"[] = ["places"];

export default function HostelSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("hostels in Nagpur");
  const [hostels, setHostels] = React.useState<google.maps.places.PlaceResult[]>([]);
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
    if (!map || !searchTerm) return;
    setLoading(true);
    
    const request = {
        query: searchTerm,
        fields: ['name', 'geometry', 'rating', 'vicinity', 'photos', 'place_id'],
    };

    const service = new google.maps.places.PlacesService(map);
    service.textSearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            setHostels(results);
            if (results[0]?.geometry?.location) {
                map.panTo(results[0].geometry.location);
            }
        }
        setLoading(false);
    });
  }, [map, searchTerm]);

  React.useEffect(() => {
    if(map) {
        performSearch();
    }
  }, [map, performSearch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch();
  };

  if (!apiKey) {
    return (
        <div className="flex flex-col items-center justify-center h-screen p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
            <h2 className="text-2xl font-bold">Google Maps API Key Missing</h2>
            <p className="text-muted-foreground mt-2 max-w-md">Please add your API key to the .env file as NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.</p>
        </div>
    )
  }

  return (
    <LoadScript
        googleMapsApiKey={apiKey}
        libraries={libraries}
        onError={() => setLoadError("ProjectDeniedMapError")}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 h-[calc(100vh-60px)]">
        <div className="flex flex-col border-r bg-background">
          <header className="bg-card border-b p-6">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your New Nest</h1>
            <p className="text-muted-foreground mt-2 text-sm">Search for hostels and PGs in your desired city.</p>
            
            <form onSubmit={handleSearch} className="mt-6 flex gap-2 items-end">
              <div className="relative flex-grow">
                <Label htmlFor="city-search" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">City or Hostel Name</Label>
                <Input 
                  id="city-search" 
                  type="text" 
                  placeholder="e.g., 'hostels in Nagpur'" 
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
          
          <main className="flex-1 overflow-y-auto p-6 space-y-6">
            {loadError === "ProjectDeniedMapError" ? (
                <Alert variant="destructive" className="bg-destructive/10">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Maps API Access Denied</AlertTitle>
                    <AlertDescription className="text-xs mt-2 space-y-2">
                        <p>The <strong>Maps JavaScript API</strong> is not enabled for this project.</p>
                        <p>To fix this, go to your Google Cloud Console and enable the "Maps JavaScript API".</p>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-2 w-full text-xs h-8"
                            onClick={() => window.open('https://console.cloud.google.com/apis/library/maps-backend.googleapis.com', '_blank')}
                        >
                            Open Console <Info className="ml-2 h-3 w-3"/>
                        </Button>
                    </AlertDescription>
                </Alert>
            ) : (
                <>
                    <h2 className="text-xl font-headline font-semibold">
                    {loading ? "Searching..." : `Showing ${hostels.length} Results`}
                    </h2>
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="h-12 w-12 text-primary animate-spin" />
                        </div>
                    ) : hostels.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {hostels.map((hostel) => (
                        <HostelCard key={hostel.place_id} hostel={hostel} />
                        ))}
                    </div>
                    ) : (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <Search className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No Hostels Found</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                        Try adjusting your search terms.
                        </p>
                    </div>
                    )}
                </>
            )}
          </main>
        </div>
        <div className="hidden lg:block h-full w-full bg-muted/30 relative">
            {loadError === "ProjectDeniedMapError" && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/50 backdrop-blur-sm z-10">
                    <div className="max-w-md p-6 bg-background rounded-lg shadow-lg border text-center">
                        <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
                        <h3 className="text-lg font-bold mb-2">Map Loading Denied</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            The map cannot load because the "Maps JavaScript API" is not enabled in your Google Cloud Project.
                        </p>
                        <Button onClick={() => window.location.reload()}>Retry Page</Button>
                    </div>
                </div>
            )}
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
                {hostels.map(place => (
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
        </div>
      </div>
    </LoadScript>
  )
}
