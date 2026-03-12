
"use client"

import * as React from "react"
import Link from "next/link"
import { Bird, MapPin, Loader2, AlertCircle, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api'

const containerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 21.1458,
  lng: 79.0882 // Nagpur
};

const mapOptions = {
    disableDefaultUI: true,
    zoomControl: true,
    styles: [
        { "featureType": "water", "stylers": [{ "color": "#cbd5e1" }] },
        { "featureType": "landscape", "stylers": [{ "color": "#f8fafc" }] },
        { "featureType": "road", "stylers": [{ "saturation": -100 }, { "lightness": 45 }] },
        { "featureType": "road.highway", "stylers": [{ "visibility": "simplified" }] },
        { "featureType": "poi", "stylers": [{ "visibility": "off" }] },
        { "featureType": "administrative", "stylers": [{ "visibility": "on" }] }
    ]
};

export default function LocationPage() {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
  })

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      {/* Fixed Top Header */}
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="rounded-full px-6 font-bold text-xs hover:bg-muted border border-border">
            Questions?
          </Button>
          <Link href="/dashboard/owner">
            <Button variant="ghost" className="rounded-full px-6 font-bold text-xs hover:bg-muted border border-border">
              Save & exit
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center pt-32 pb-32 px-6 lg:px-12">
        <div className="max-w-[640px] w-full space-y-8">
          <div className="space-y-3 text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Where’s your place located?
            </h1>
            <p className="text-muted-foreground font-medium">
              Your address is only shared with guests after they’ve made a reservation.
            </p>
          </div>

          {/* Map Area */}
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-muted border border-border group shadow-inner">
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={13}
                options={mapOptions}
              >
                <Marker position={center} />
              </GoogleMap>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#f1f5f9]">
                {loadError ? (
                    <div className="max-w-xs space-y-4 animate-in fade-in zoom-in duration-500">
                        <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                            <AlertCircle className="h-6 w-6 text-destructive" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-black text-sm uppercase tracking-wider text-foreground">Project Access Denied</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Google Maps failed to load. Please ensure the <b>Maps JavaScript API</b> is enabled and billing is active in your Cloud Console.
                            </p>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="rounded-full h-9 text-[10px] font-black uppercase tracking-widest bg-white"
                            asChild
                        >
                            <a href="https://console.cloud.google.com/google/maps-apis/api-list" target="_blank" rel="noopener noreferrer">
                                Fix in Console <ExternalLink className="ml-2 h-3 w-3" />
                            </a>
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-8 w-8 animate-spin opacity-20 text-primary" />
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Initializing Map...</p>
                    </div>
                )}
              </div>
            )}

            {/* Address Search Overlay */}
            <div className="absolute top-6 left-6 right-6 z-10">
                <div className="relative group/search">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-foreground">
                        <MapPin className="h-5 w-5" />
                    </div>
                    <Input 
                        placeholder="Enter your address" 
                        className="h-14 w-full pl-14 pr-6 rounded-full border-none shadow-2xl bg-white text-base font-medium focus-visible:ring-2 focus-visible:ring-foreground transition-all"
                    />
                </div>
            </div>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t">
        {/* Progress Bar Segments */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/structure" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98]"
            >
              Next
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
