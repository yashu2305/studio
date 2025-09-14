"use client"

import * as React from "react"
import Image from "next/image"
import { Heart, Star, Shield, MapPin, BedDouble, Users } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { hostels as allHostels } from "@/lib/data"
import type { Hostel } from "@/lib/types"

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

function FavoriteHostelCard({ hostel, onRemove }: { hostel: Hostel; onRemove: (id: number) => void }) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl">
      <CardHeader className="p-0 relative">
        <Image
          src={hostel.imageUrl}
          alt={hostel.name}
          width={400}
          height={250}
          className="w-full h-48 object-cover"
          data-ai-hint="hostel exterior"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-3 right-3 rounded-full h-8 w-8 bg-white/80 backdrop-blur-sm"
          aria-label="Remove from favorites"
          onClick={() => onRemove(hostel.id)}
        >
          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
        </Button>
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
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button size="sm" className="w-full">View Details</Button>
      </CardFooter>
    </Card>
  )
}


export default function FavoritesPage() {
  const [favoriteHostels, setFavoriteHostels] = React.useState(allHostels.filter(h => h.isFavorited));

  const handleRemoveHostel = (id: number) => {
    setFavoriteHostels(prev => prev.filter(h => h.id !== id));
  }

  return (
    <div className="w-full">
      <header className="bg-card border-b p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Your Saved Favorites</h1>
        <p className="text-muted-foreground mt-2">All your top choices, conveniently in one place.</p>
      </header>

      <main className="p-6 md:p-8">
        {favoriteHostels.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favoriteHostels.map(hostel => <FavoriteHostelCard key={hostel.id} hostel={hostel} onRemove={handleRemoveHostel} />)}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
            <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No Favorite Accommodations Yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Start searching and click the heart icon to save your favorites.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
