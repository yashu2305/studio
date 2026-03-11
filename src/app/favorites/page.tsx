
"use client"

import * as React from "react"
import Image from "next/image"
import { Heart, Star, Shield, MapPin, BedDouble, Users, Utensils, Vegan, Drumstick, MessageCircle } from "lucide-react"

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
import { Separator } from "@/components/ui/separator"
import { hostels, messes } from "@/lib/data"
import type { Hostel, Mess } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import placeholderImages from "@/app/lib/placeholder-images.json"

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
          src={placeholderImages.hostel.src}
          alt={hostel.name}
          width={placeholderImages.hostel.width}
          height={placeholderImages.hostel.height}
          className="w-full h-48 object-cover"
          data-ai-hint="white background"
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

function FavoriteMessCard({ mess, onRemove }: { mess: Mess; onRemove: (id: number) => void }) {
    const MessTypeIcon = ({ type }: { type: Mess["type"] }) => {
        switch (type) {
            case "Veg": return <Vegan className="w-4 h-4 text-green-600" />;
            case "Non-Veg": return <Drumstick className="w-4 h-4 text-red-600" />;
            case "Both": return <Utensils className="w-4 h-4 text-orange-600" />;
            default: return null;
        }
    };
    return (
        <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl">
            <CardHeader className="p-0 relative">
                <Image 
                    src={placeholderImages.mess.src} 
                    alt={mess.name} 
                    width={placeholderImages.mess.width} 
                    height={placeholderImages.mess.height} 
                    className="w-full h-48 object-cover" 
                    data-ai-hint="white background"
                />
                <Button size="icon" variant="secondary" className="absolute top-3 right-3 rounded-full h-8 w-8 bg-white/80 backdrop-blur-sm" onClick={() => onRemove(mess.id)}>
                    <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                </Button>
            </CardHeader>
            <CardContent className="p-4 flex-grow">
                <CardTitle className="text-lg font-headline mb-1">{mess.name}</CardTitle>
                <CardDescription className="text-sm mb-2">{mess.distance}km away</CardDescription>
                <div className="flex justify-between items-center mb-4">
                    <StarRating rating={mess.rating} />
                    <p className="text-lg font-semibold font-headline text-primary">₹{mess.price}<span className="text-xs font-body text-muted-foreground font-normal">/month</span></p>
                </div>
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MessTypeIcon type={mess.type} />
                    <span>{mess.type}</span>
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Button size="sm" className="w-full">Subscribe</Button>
            </CardFooter>
        </Card>
    );
}

export default function FavoritesPage() {
  const [favoriteHostels, setFavoriteHostels] = React.useState(hostels.filter(h => h.isFavorited));
  const [favoriteMesses, setFavoriteMesses] = React.useState(messes.filter(m => m.isFavorited));

  const handleRemoveHostel = (id: number) => {
    setFavoriteHostels(prev => prev.filter(h => h.id !== id));
  }

  const handleRemoveMess = (id: number) => {
    setFavoriteMesses(prev => prev.filter(m => m.id !== id));
  }

  return (
    <div className="w-full">
      <header className="bg-card border-b p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Your Saved Favorites</h1>
        <p className="text-muted-foreground mt-2">All your top choices, conveniently in one place.</p>
      </header>

      <main className="p-6 md:p-8">
        <Tabs defaultValue="hostels" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="hostels">
              <BedDouble className="mr-2 h-4 w-4" /> Hostels ({favoriteHostels.length})
            </TabsTrigger>
            <TabsTrigger value="messes">
              <Utensils className="mr-2 h-4 w-4" /> Messes ({favoriteMesses.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="hostels">
            {favoriteHostels.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {favoriteHostels.map(hostel => <FavoriteHostelCard key={hostel.id} hostel={hostel} onRemove={handleRemoveHostel} />)}
              </div>
            ) : (
              <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Favorite Hostels Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start searching and click the heart icon to save your favorites.
                </p>
              </div>
            )}
          </TabsContent>
          <TabsContent value="messes">
             {favoriteMesses.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {favoriteMesses.map(mess => <FavoriteMessCard key={mess.id} mess={mess} onRemove={handleRemoveMess} />)}
              </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
                    <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No Favorite Messes Yet</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                    Browse mess options and save the ones you like.
                    </p>
                </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
