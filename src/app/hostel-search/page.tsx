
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
  CheckCircle2,
  XCircle,
  Calendar,
  ChevronRight,
  ChevronLeft,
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
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GoogleMap, LoadScript, Marker, InfoWindow } from "@react-google-maps/api"
import { hostels as localHostels } from "@/lib/data"
import type { Hostel, Booking, RoommatePreferences } from "@/lib/types"
import { useUser, useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp, doc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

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

function ContactOwnerDialog({ hostel }: { hostel: Hostel }) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [message, setMessage] = React.useState(`I'm interested in ${hostel.name}!`);
  const [isSending, setIsSending] = React.useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) {
        toast({ variant: "destructive", title: "Action Required", description: "Please log in to contact owners." });
        return;
    }

    setIsSending(true);
    const inquiryData = {
        senderUid: user.uid,
        senderName: user.displayName || user.email || "Student",
        ownerUid: hostel.ownerUid,
        hostelId: hostel.id,
        hostelName: hostel.name,
        message: message,
        createdAt: serverTimestamp(),
    };

    addDoc(collection(db, "inquiries"), inquiryData)
        .then(() => {
            toast({ title: "Message Sent!", description: `The owner of ${hostel.name} will be notified.` });
            setIsSending(false);
        })
        .catch(async (error) => {
            const permissionError = new FirestorePermissionError({
                path: "inquiries",
                operation: 'create',
                requestResourceData: inquiryData,
            });
            errorEmitter.emit('permission-error', permissionError);
            setIsSending(false);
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
          <DialogTitle>Contact owner of {hostel.name}</DialogTitle>
          <DialogDescription>
            Fill out the form below to send a message to the hostel owner.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSendMessage}>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                Name
                </Label>
                <Input id="name" value={user?.displayName || user?.email || "Student"} disabled className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="message" className="text-right">
                Message
                </Label>
                <Input
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="col-span-3"
                required
                />
            </div>
            </div>
            <DialogFooter>
                <Button type="submit" disabled={isSending}>
                    {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Send Message
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BookingForm({ hostel, onSuccess }: { hostel: Hostel, onSuccess: () => void }) {
    const { user } = useUser();
    const db = useFirestore();
    const { toast } = useToast();
    const [step, setStep] = React.useState(1);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const [formData, setFormData] = React.useState({
        moveInDate: "",
        duration: "1 Year",
        preferences: {
            cleanliness: "Very important",
            noiseLevel: "Quiet",
            studyHabits: "Regular study schedule",
            interests: "Reading, Gaming",
            sleepSchedule: "Early bird"
        } as RoommatePreferences
    });

    const handleBookingSubmit = () => {
        if (!user || !db) return;
        setIsSubmitting(true);

        const bookingData: Partial<Booking> = {
            studentUid: user.uid,
            studentName: user.displayName || user.email || "Student",
            ownerUid: hostel.ownerUid,
            hostelId: hostel.id,
            hostelName: hostel.name,
            status: 'pending',
            price: hostel.price,
            moveInDate: formData.moveInDate,
            duration: formData.duration,
            preferences: formData.preferences,
            createdAt: serverTimestamp(),
        };

        // 1. Create Booking
        addDoc(collection(db, "bookings"), bookingData)
            .then(() => {
                // 2. Update User Profile Preferences for future matching
                const userRef = doc(db, "users", user.uid);
                setDoc(userRef, { 
                    preferences: formData.preferences 
                }, { merge: true }).catch(() => {}); // silent fail for profile update

                toast({ 
                    title: "Booking Initiated!", 
                    description: "Your preferences have been saved and the owner notified." 
                });
                onSuccess();
            })
            .catch(async (error) => {
                const permissionError = new FirestorePermissionError({
                    path: "bookings",
                    operation: 'create',
                    requestResourceData: bookingData,
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsSubmitting(false);
            });
    };

    return (
        <div className="p-1">
            <div className="mb-6">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                    <span className={step === 1 ? "text-primary" : ""}>Step 1: Stay Details</span>
                    <span className={step === 2 ? "text-primary" : ""}>Step 2: Roommate Match</span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-primary transition-all duration-300" 
                        style={{ width: `${(step / 2) * 100}%` }}
                    />
                </div>
            </div>

            {step === 1 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-2">
                        <Label htmlFor="moveIn">Expected Move-in Date</Label>
                        <Input 
                            id="moveIn" 
                            type="date" 
                            value={formData.moveInDate} 
                            onChange={e => setFormData({...formData, moveInDate: e.target.value})}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Duration of Stay</Label>
                        <Select value={formData.duration} onValueChange={v => setFormData({...formData, duration: v})}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="6 Months">6 Months</SelectItem>
                                <SelectItem value="1 Year">1 Year</SelectItem>
                                <SelectItem value="2 Years">2 Years</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button className="w-full mt-4" onClick={() => setStep(2)} disabled={!formData.moveInDate}>
                        Next: Preferences <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="grid gap-4">
                        <div className="space-y-2">
                            <Label>Cleanliness Priority</Label>
                            <Select 
                                value={formData.preferences.cleanliness} 
                                onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, cleanliness: v}})}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Very important">Very important</SelectItem>
                                    <SelectItem value="Somewhat important">Somewhat important</SelectItem>
                                    <SelectItem value="Not important">Not important</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Sleep Schedule</Label>
                            <Select 
                                value={formData.preferences.sleepSchedule} 
                                onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, sleepSchedule: v}})}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Early bird">Early bird</SelectItem>
                                    <SelectItem value="Night owl">Night owl</SelectItem>
                                    <SelectItem value="Flexible">Flexible</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Study Habits</Label>
                            <Select 
                                value={formData.preferences.studyHabits} 
                                onValueChange={v => setFormData({...formData, preferences: {...formData.preferences, studyHabits: v}})}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Regular study schedule">Regular study schedule</SelectItem>
                                    <SelectItem value="Study as needed">Study as needed</SelectItem>
                                    <SelectItem value="Prefer to study in groups">Prefer to study in groups</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex gap-2 mt-6">
                        <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                            <ChevronLeft className="mr-2 h-4 w-4" /> Back
                        </Button>
                        <Button className="flex-1" onClick={handleBookingSubmit} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Confirm Booking
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function HostelDetailsDialog({ hostel }: { hostel: Hostel }) {
    const [isBookingMode, setIsBookingMode] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <Dialog open={isOpen} onOpenChange={(v) => { setIsOpen(v); if(!v) setIsBookingMode(false); }}>
            <DialogTrigger asChild>
                <Button size="sm">View Details</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden flex flex-col">
                <ScrollArea className="flex-1">
                    <div className="p-0">
                        {/* Image Gallery */}
                        <div className="relative group">
                            <Carousel className="w-full">
                                <CarouselContent>
                                    {(hostel.photos && hostel.photos.length > 0 ? hostel.photos : [hostel.imageUrl]).map((photo, index) => (
                                        <CarouselItem key={index}>
                                            <div className="relative h-64 md:h-80 w-full">
                                                <Image 
                                                    src={photo} 
                                                    alt={`${hostel.name} view ${index + 1}`} 
                                                    fill 
                                                    className="object-cover"
                                                />
                                            </div>
                                        </CarouselItem>
                                    ))}
                                </CarouselContent>
                                <CarouselPrevious className="left-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <CarouselNext className="right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Carousel>
                            <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                                {hostel.type}
                            </Badge>
                        </div>

                        <div className="p-6 space-y-6">
                            {isBookingMode ? (
                                <div className="animate-in fade-in slide-in-from-bottom-4">
                                    <h2 className="text-2xl font-headline font-bold mb-2">Book Your Stay</h2>
                                    <p className="text-muted-foreground text-sm mb-6">Tell us about your stay and lifestyle to find the best roommate.</p>
                                    <BookingForm hostel={hostel} onSuccess={() => setIsOpen(false)} />
                                </div>
                            ) : (
                                <>
                                    {/* Header Info */}
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                        <div className="space-y-1">
                                            <h2 className="text-3xl font-headline font-bold text-primary">{hostel.name}</h2>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <MapPin className="h-4 w-4" />
                                                <span className="text-sm">{hostel.address || `${hostel.area}, ${hostel.city}`}</span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-2">
                                                <StarRating rating={hostel.rating} />
                                                <Badge variant="outline" className="flex items-center gap-1 border-green-500 bg-green-50 text-green-700">
                                                    <Shield className="h-3 w-3" />
                                                    Safety Score: {hostel.safetyScore}/10
                                                </Badge>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-3xl font-bold text-primary">₹{hostel.price.toLocaleString()}</p>
                                            <p className="text-xs text-muted-foreground">per month (Starting from)</p>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Description */}
                                    <div className="space-y-2">
                                        <h3 className="text-lg font-semibold flex items-center gap-2">
                                            <Info className="h-5 w-5 text-primary" /> About this Hostel
                                        </h3>
                                        <p className="text-muted-foreground text-sm leading-relaxed">
                                            {hostel.description || "Welcome to your potential new home. This property offers a comfortable stay tailored for students, with a focus on convenience and safety."}
                                        </p>
                                    </div>

                                    {/* Amenities */}
                                    {hostel.amenities && (
                                        <div className="space-y-3">
                                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                                <CheckCircle2 className="h-5 w-5 text-green-600" /> Amenities
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {hostel.amenities.map(amenity => (
                                                    <Badge key={amenity} variant="secondary" className="bg-muted text-foreground">
                                                        {amenity}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Rules */}
                                    {hostel.rules && (
                                        <div className="space-y-3">
                                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                                <XCircle className="h-5 w-5 text-destructive" /> House Rules
                                            </h3>
                                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                                                {hostel.rules.map(rule => (
                                                    <li key={rule} className="flex items-center gap-2">
                                                        <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
                                                        {rule}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </ScrollArea>
                {!isBookingMode && (
                    <div className="p-4 border-t bg-card flex justify-between items-center">
                        <ContactOwnerDialog hostel={hostel} />
                        <Button onClick={() => setIsBookingMode(true)} className="px-8">
                            Book Now
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

function LocalHostelCard({ hostel }: { hostel: Hostel }) {
  const [isFavorited, setIsFavorited] = React.useState(hostel.isFavorited)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border">
      <CardHeader className="p-0 relative">
        <Image
          src={hostel.imageUrl}
          alt={hostel.name}
          width={400}
          height={250}
          className="w-full h-48 object-cover"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-3 right-3 rounded-full h-8 w-8 bg-white/80 backdrop-blur-sm"
          onClick={(e) => {
              e.stopPropagation();
              setIsFavorited(!isFavorited);
          }}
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
          <MapPin className="w-4 h-4" /> {hostel.area}, {hostel.city}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={hostel.rating} />
          <Badge variant="outline" className="flex items-center gap-1 border-green-500 bg-green-50 text-green-700">
            <Shield className="h-3 w-3" />
            {hostel.safetyScore}/10
          </Badge>
        </div>
        <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">{hostel.type}</span>
            <span className="font-bold text-primary">₹{hostel.price}/mo</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog hostel={hostel} />
        <HostelDetailsDialog hostel={hostel} />
      </CardFooter>
    </Card>
  )
}

function GoogleHostelCard({ hostel }: { hostel: google.maps.places.PlaceResult }) {
  // Note: For Google results, we don't have a local owner UID, so we'll route to a demo ID
  const demoHostel: Hostel = {
      id: 0,
      name: hostel.name || "Unknown",
      city: "Nagpur",
      area: hostel.vicinity || "Nagpur",
      price: 0,
      rating: hostel.rating || 0,
      gender: 'Co-ed',
      imageUrl: "https://placehold.co/400x250/FFFFFF/64748b.png?text=Demo+Hostel",
      isFavorited: false,
      safetyScore: hostel.rating ? hostel.rating * 2 : 0,
      type: "Hostel",
      ownerUid: "demo-owner-id"
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl border-border">
      <CardHeader className="p-0 relative">
        <div className="w-full h-48 bg-muted flex items-center justify-center">
            <Image
                src="https://placehold.co/400x250/FFFFFF/64748b.png?text=Demo+Hostel"
                alt={hostel.name || "Hostel image"}
                width={400}
                height={250}
                className="w-full h-48 object-cover"
            />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline mb-1">{hostel.name}</CardTitle>
        <CardDescription className="flex items-center text-sm gap-1 mb-2">
          <MapPin className="w-4 h-4" /> {hostel.vicinity}
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          {hostel.rating && <StarRating rating={hostel.rating} />}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog hostel={demoHostel} />
        <Button size="sm">View Details</Button>
      </CardFooter>
    </Card>
  )
}

const libraries: "places"[] = ["places"];

export default function HostelSearchPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [googleHostels, setGoogleHostels] = React.useState<google.maps.places.PlaceResult[]>([]);
  const [filteredLocalHostels, setFilteredLocalHostels] = React.useState<Hostel[]>(localHostels);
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
    // Search local data
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = localHostels.filter(h => 
        h.name.toLowerCase().includes(lowerSearch) || 
        h.area.toLowerCase().includes(lowerSearch)
    );
    setFilteredLocalHostels(filtered);

    // Search Google Maps if available
    if (!map || !searchTerm) return;
    setLoading(true);
    
    const request = {
        query: `hostels in ${searchTerm} Nagpur`,
        fields: ['name', 'geometry', 'rating', 'vicinity', 'photos', 'place_id'],
    };

    const service = new google.maps.places.PlacesService(map);
    service.textSearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            setGoogleHostels(results);
            if (results[0]?.geometry?.location) {
                map.panTo(results[0].geometry.location);
            }
        } else {
            setGoogleHostels([]);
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
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your New Nest</h1>
            <p className="text-muted-foreground mt-2 text-sm">Search for hostels and PGs in your desired city.</p>
            
            <form onSubmit={handleSearch} className="mt-6 flex gap-2 items-end">
              <div className="relative flex-grow">
                <Label htmlFor="city-search" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">City or Hostel Name</Label>
                <Input 
                  id="city-search" 
                  type="text" 
                  placeholder="e.g., 'Dharampeth' or 'Sitabuldi'" 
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
            {/* Local Recommended Data */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-headline font-semibold">Recommended Listings</h2>
                    <Badge variant="secondary">Local Data</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredLocalHostels.map((hostel) => (
                        <LocalHostelCard key={hostel.id} hostel={hostel} />
                    ))}
                </div>
            </section>

            {/* Google Maps Results */}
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
                            Live map search is currently disabled. Please use the recommended listings above.
                        </AlertDescription>
                    </Alert>
                ) : loading ? (
                    <div className="flex items-center justify-center py-10">
                        <Loader2 className="h-10 w-10 text-primary animate-spin" />
                    </div>
                ) : googleHostels.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {googleHostels.map((hostel) => (
                            <GoogleHostelCard key={hostel.place_id} hostel={hostel} />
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
                            Please check your README.md for instructions on enabling the Maps JavaScript API in your Google Cloud Project.
                        </p>
                        <Button variant="outline" onClick={() => window.location.reload()}>Retry Connection</Button>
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
                    {googleHostels.map(place => (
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
