
"use client"

import * as React from "react"
import Image from "next/image"
import {
  Search,
  Star,
  Heart,
  MessageCircle,
  Utensils,
  Vegan,
  Drumstick,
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
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { messes as allMesses } from "@/lib/data"
import type { Mess } from "@/lib/types"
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
import { Slider } from "@/components/ui/slider"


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

function MessCard({ mess }: { mess: Mess }) {
  const [isFavorited, setIsFavorited] = React.useState(mess.isFavorited)

  const MessTypeIcon = ({ type }: { type: Mess["type"] }) => {
    switch (type) {
      case "Veg":
        return <Vegan className="w-4 h-4 text-green-600" />
      case "Non-Veg":
        return <Drumstick className="w-4 h-4 text-red-600" />
      case "Both":
        return <Utensils className="w-4 h-4 text-orange-600" />
      default:
        return null
    }
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl">
      <CardHeader className="p-0 relative">
        <Image
          src={mess.imageUrl}
          alt={mess.name}
          width={400}
          height={250}
          className="w-full h-48 object-cover"
          data-ai-hint="indian food"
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
        <CardDescription className="text-sm mb-2">
          {mess.distance}km away
        </CardDescription>
        <div className="flex justify-between items-center mb-4">
          <StarRating rating={mess.rating} />
          <p className="text-lg font-semibold font-headline text-primary">
            ₹{mess.price}
            <span className="text-xs font-body text-muted-foreground font-normal">/month</span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MessTypeIcon type={mess.type} />
          <span>{mess.type}</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <ContactOwnerDialog messName={mess.name} />
        <Button size="sm">Subscribe</Button>
      </CardFooter>
    </Card>
  )
}

export default function MessSearchPage() {
    const [messes, setMesses] = React.useState(allMesses);
    const [distance, setDistance] = React.useState([10]);
    const [diet, setDiet] = React.useState({ veg: false, nonVeg: false });
    const [rating, setRating] = React.useState(0);

    const handleSearch = () => {
        const filteredMesses = allMesses.filter(mess => {
            const matchesDistance = mess.distance <= distance[0];
            const matchesRating = mess.rating >= rating;

            const selectedDiets: (Mess['type'])[] = [];
            if(diet.veg) selectedDiets.push('Veg', 'Both');
            if(diet.nonVeg) selectedDiets.push('Non-Veg', 'Both');
            
            const matchesDiet = selectedDiets.length === 0 || selectedDiets.includes(mess.type);
            
            return matchesDistance && matchesRating && matchesDiet;
        });
        setMesses(filteredMesses);
    };

    const handleDietChange = (type: 'veg' | 'nonVeg') => {
        setDiet(prev => ({...prev, [type]: !prev[type]}));
    }

  return (
    <div className="w-full">
      <header className="bg-card border-b p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your Daily Meals</h1>
        <p className="text-muted-foreground mt-2">Search for mess and tiffin services near you.</p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <Label>Dietary Preference</Label>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center space-x-2">
                    <Checkbox id="veg" checked={diet.veg} onCheckedChange={() => handleDietChange('veg')} />
                    <Label htmlFor="veg">Veg</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Checkbox id="non-veg" checked={diet.nonVeg} onCheckedChange={() => handleDietChange('nonVeg')} />
                    <Label htmlFor="non-veg">Non-Veg</Label>
                </div>
              </div>
            </div>

            <div>
              <Label>Max Distance: <span className="font-bold text-primary">{distance[0]} km</span></Label>
              <Slider
                value={distance}
                max={10}
                step={0.5}
                onValueChange={setDistance}
              />
            </div>
            
            <div>
              <Label>Minimum Rating</Label>
              <div className="flex gap-1 mt-2">
                {[1,2,3,4,5].map(r => 
                    <Button 
                        key={r} 
                        variant={rating === r ? "default" : "outline"} 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => setRating(r === rating ? 0 : r)}
                    >
                        <Star className="h-4 w-4"/>
                    </Button>
                )}
              </div>
            </div>

            <Button className="w-full" onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" />
                Search Messes
            </Button>
        </div>
      </header>

      <main className="p-6 md:p-8">
        <h2 className="text-2xl font-headline font-semibold mb-4">
          Showing {messes.length} Results
        </h2>
        {messes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {messes.map((mess) => (
              <MessCard key={mess.id} mess={mess} />
            ))}
          </div>
        ) : (
            <div className="text-center py-16 border-2 border-dashed rounded-lg mt-6">
                <Search className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Messes Found</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Try adjusting your search filters to find what you're looking for.
                </p>
            </div>
        )}
      </main>
    </div>
  )
}
