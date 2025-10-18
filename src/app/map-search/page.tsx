
"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Autocomplete } from '@react-google-maps/api';
import { Loader2, Search, MapPin, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';


const containerStyle = {
  width: '100%',
  height: '100%',
};

// Default center to Nagpur, India
const defaultCenter = {
  lat: 21.1458,
  lng: 79.0882
};

const libraries: "places"[] = ["places"];

const MapSearchPage = () => {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });

  const { toast } = useToast();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [center, setCenter] = useState(defaultCenter);
  const [places, setPlaces] = useState<google.maps.places.PlaceResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<google.maps.places.PlaceResult | null>(null);
  
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const performSearch = useCallback((mapInstance: google.maps.Map | null, location: google.maps.LatLng | google.maps.LatLngLiteral) => {
    if (!mapInstance) return;

    const service = new google.maps.places.PlacesService(mapInstance);
    const request: google.maps.places.PlaceSearchRequest = {
      location: location,
      rankBy: google.maps.places.RankBy.DISTANCE, // Rank by distance from the location
      keyword: 'hostel OR "student housing" OR pg OR mess OR canteen OR "tiffin service"', // Combine keywords
    };

    service.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        setPlaces(results);
      } else {
        setPlaces([]);
      }
    });
  }, []);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  useEffect(() => {
    if (map) {
      // Try to get user's current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const userLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            setCenter(userLocation);
            map.panTo(userLocation);
            map.setZoom(15);
            performSearch(map, userLocation);
            toast({
              title: "Location Found",
              description: "Showing places near your current location.",
            });
          },
          () => {
            // User denied or error occurred, use default location
            toast({
              title: "Location Access Denied",
              description: "Using default location. You can search for a location manually.",
            });
            performSearch(map, defaultCenter);
          }
        );
      } else {
        // Geolocation not supported, use default
         toast({
              title: "Geolocation Not Supported",
              description: "Using default location. You can search for a location manually.",
            });
        performSearch(map, defaultCenter);
      }
    }
  }, [map, performSearch, toast]);


  const onAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete;
  }, []);

  const onPlaceChanged = () => {
    if (autocompleteRef.current) {
      const place = autocompleteRef.current.getPlace();
      if (place.geometry && place.geometry.location) {
        const newCenter = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
        };
        setCenter(newCenter);
        if (map) {
          map.panTo(newCenter);
          map.setZoom(15);
          performSearch(map, newCenter);
        }
      }
    }
  };

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  if (loadError) {
    return (
        <div className="flex flex-col items-center justify-center h-full w-full text-center p-4">
            <h2 className="text-xl font-semibold text-destructive mb-2">Could not load the map.</h2>
            <p className="text-muted-foreground">Please check if the Google Maps API key is configured correctly and has the required APIs (Maps JavaScript API, Places API) enabled.</p>
        </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full">
        {isLoaded ? (
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={12}
                onLoad={onMapLoad}
                onUnmount={onUnmount}
                options={{
                    disableDefaultUI: true,
                    zoomControl: true,
                    styles: [ 
                        {
                            "featureType": "poi",
                            "stylers": [{ "visibility": "off" }]
                        },
                        {
                            "featureType": "transit",
                            "stylers": [{ "visibility": "off" }]
                        }
                    ]
                }}
            >
                {places.map(place => (
                    <Marker
                        key={place.place_id}
                        position={place.geometry?.location}
                        onClick={() => setSelectedPlace(place)}
                    />
                ))}

                {selectedPlace && (
                    <InfoWindow
                        position={selectedPlace.geometry?.location}
                        onCloseClick={() => setSelectedPlace(null)}
                    >
                        <div className="max-w-xs p-1">
                            {selectedPlace.photos && selectedPlace.photos.length > 0 && (
                                <div className="mb-2 rounded-md overflow-hidden">
                                     <Image 
                                        src={selectedPlace.photos[0].getUrl({ maxWidth: 400, maxHeight: 300 })}
                                        alt={selectedPlace.name || 'Place image'}
                                        width={300}
                                        height={200}
                                        className="object-cover"
                                     />
                                </div>
                            )}
                            <h3 className="font-bold text-md mb-1">{selectedPlace.name}</h3>
                            <p className="text-sm text-muted-foreground flex items-start gap-1">
                                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                                <span>{selectedPlace.vicinity}</span>
                            </p>
                            {selectedPlace.rating && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" /> 
                                    <span>{selectedPlace.rating} ({selectedPlace.user_ratings_total} ratings)</span>
                                </p>
                            )}
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>
        ) : (
            <div className="flex items-center justify-center h-full w-full">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )}

        <Card className="absolute top-4 left-4 z-10 w-full max-w-md">
            <CardHeader>
                <CardTitle>Search for Places</CardTitle>
            </CardHeader>
            <CardContent>
                <Autocomplete
                    onLoad={onAutocompleteLoad}
                    onPlaceChanged={onPlaceChanged}
                >
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Enter a city or area"
                            className="w-full pl-10"
                        />
                    </div>
                </Autocomplete>
            </CardContent>
        </Card>
    </div>
  );
};

export default MapSearchPage;
