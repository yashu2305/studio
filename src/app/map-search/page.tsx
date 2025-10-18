
"use client";

import React, { useState, useRef, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Autocomplete } from '@react-google-maps/api';
import { Loader2, Search, MapPin, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [center, setCenter] = useState(defaultCenter);
  const [places, setPlaces] = useState<google.maps.places.PlaceResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<google.maps.places.PlaceResult | null>(null);
  
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    // Perform an initial search around the default center
    performSearch(mapInstance, defaultCenter);
  }, []);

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
        map?.panTo(newCenter);
        map?.setZoom(14);
        performSearch(map, newCenter);
      }
    }
  };

  const performSearch = (mapInstance: google.maps.Map | null, location: google.maps.LatLngLiteral) => {
    if (!mapInstance) return;
    
    const service = new google.maps.places.PlacesService(mapInstance);
    const keywords = ["hostel", "student housing", "pg", "mess", "canteen", "tiffin service"];

    const requests = keywords.map(keyword => ({
      location,
      radius: 5000, // 5km radius
      keyword,
    }));

    setPlaces([]); // Clear previous results
    
    let allResults: google.maps.places.PlaceResult[] = [];
    let requestsCompleted = 0;

    requests.forEach(request => {
      service.nearbySearch(request, (results, status) => {
        requestsCompleted++;
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          allResults = [...allResults, ...results];
        }
        
        // After all requests are done, de-duplicate and set state
        if (requestsCompleted === requests.length) {
          const uniqueResults = Array.from(new Map(allResults.map(item => [item.place_id, item])).values());
          setPlaces(uniqueResults);
        }
      });
    });
  };

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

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
                    styles: [ // Optional: Add a custom map style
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
