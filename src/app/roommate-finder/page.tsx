
"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { findRoommateMatches } from "./actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RoommateMatchOutput } from "@/ai/flows/roommate-match";
import { Loader2, Users, Sparkles, Info, School, MessageCircle } from "lucide-react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
  } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { Textarea } from "@/components/ui/textarea";
import placeholderImages from '@/lib/placeholder-images.json';

const questionnaireSchema = z.object({
  cleanliness: z.string().min(1, "Please select an option"),
  noiseLevel: z.string().min(1, "Please select an option"),
  studyHabits: z.string().min(1, "Please select an option"),
  interests: z.string().min(1, "Please enter at least one interest"),
  sleepSchedule: z.string().min(1, "Please select an option"),
  college: z.string().min(1, "Please select your college"),
});

type QuestionnaireForm = z.infer<typeof questionnaireSchema>;

const CompatibilityBadge = ({ level }: { level: string }) => {
    const levelLower = level.toLowerCase();
    let colorClasses = "bg-gray-100 text-gray-800";
    if (levelLower === 'high') colorClasses = "bg-green-100 text-green-800 border-green-300";
    if (levelLower === 'medium') colorClasses = "bg-yellow-100 text-yellow-800 border-yellow-300";
    if (levelLower === 'low') colorClasses = "bg-red-100 text-red-800 border-red-300";

    return <Badge variant="outline" className={colorClasses}>{level} Compatibility</Badge>
}

function ContactDialog({ roommateName }: { roommateName: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <MessageCircle className="mr-2 h-4 w-4" /> Contact {roommateName.split(' ')[0]}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send a message to {roommateName}</DialogTitle>
          <DialogDescription>
            Introduce yourself and see if you're a good fit!
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Textarea
              id="message"
              placeholder={`Hi ${roommateName}, I saw your profile on Student Nest...`}
              className="min-h-[120px]"
            />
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

export default function RoommateFinderPage() {
  const [matches, setMatches] = useState<RoommateMatchOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<QuestionnaireForm>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: {
        cleanliness: "",
        noiseLevel: "",
        studyHabits: "",
        interests: "Reading, Gaming",
        sleepSchedule: "",
        college: "",
    }
  });

  const onSubmit = async (data: QuestionnaireForm) => {
    setIsLoading(true);
    setError(null);
    setMatches(null);
    try {
      const result = await findRoommateMatches({ questionnaire: data });
      setMatches(result);
    } catch (e: any) {
      setError("Failed to find matches. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
        <header className="bg-card border-b p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight text-primary">Find Your Perfect Roommate</h1>
            <p className="text-muted-foreground mt-2">Answer a few questions to get matched with compatible roommates.</p>
        </header>
      <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="font-headline">Personality Questionnaire</CardTitle>
            <CardDescription>
              Your answers help us find the best fit for you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <Label>Cleanliness</Label>
                <Controller
                  name="cleanliness"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="How important is cleanliness?" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Very important">Very important</SelectItem>
                            <SelectItem value="Somewhat important">Somewhat important</SelectItem>
                            <SelectItem value="Not important">Not important</SelectItem>
                        </SelectContent>
                    </Select>
                  )}
                />
                {errors.cleanliness && <p className="text-red-500 text-sm mt-1">{errors.cleanliness.message}</p>}
              </div>

              <div>
                <Label>Preferred Noise Level</Label>
                 <Controller
                  name="noiseLevel"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select a noise level" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Quiet">Quiet</SelectItem>
                            <SelectItem value="Moderate">Moderate</SelectItem>
                            <SelectItem value="Social">Social</SelectItem>
                        </SelectContent>
                    </Select>
                  )}
                />
                 {errors.noiseLevel && <p className="text-red-500 text-sm mt-1">{errors.noiseLevel.message}</p>}
              </div>

               <div>
                <Label>Study Habits</Label>
                 <Controller
                  name="studyHabits"
                  control={control}
                  render={({ field }) => (
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="Describe your study habits" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Regular study schedule">Regular study schedule</SelectItem>
                            <SelectItem value="Study as needed">Study as needed</SelectItem>
                            <SelectItem value="Prefer to study in groups">Prefer to study in groups</SelectItem>
                        </SelectContent>
                    </Select>
                  )}
                />
                 {errors.studyHabits && <p className="text-red-500 text-sm mt-1">{errors.studyHabits.message}</p>}
              </div>

              <div>
                <Label>Interests & Hobbies</Label>
                 <Controller
                  name="interests"
                  control={control}
                  render={({ field }) => (
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="List your interests" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Hiking, Reading, Gaming">Hiking, Reading, Gaming</SelectItem>
                            <SelectItem value="Movies, Music, Sports">Movies, Music, Sports</SelectItem>
                            <SelectItem value="Cooking, Art, Traveling">Cooking, Art, Traveling</SelectItem>
                        </SelectContent>
                    </Select>
                  )}
                />
                 {errors.interests && <p className="text-red-500 text-sm mt-1">{errors.interests.message}</p>}
              </div>

              <div>
                <Label>Sleep Schedule</Label>
                 <Controller
                  name="sleepSchedule"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select your sleep schedule" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Early bird">Early bird</SelectItem>
                            <SelectItem value="Night owl">Night owl</SelectItem>
                            <SelectItem value="Flexible">Flexible</SelectItem>
                        </SelectContent>
                    </Select>
                  )}
                />
                 {errors.sleepSchedule && <p className="text-red-500 text-sm mt-1">{errors.sleepSchedule.message}</p>}
              </div>

              <div>
                <Label>College</Label>
                <Controller
                  name="college"
                  control={control}
                  render={({ field }) => (
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select your college" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="VNIT">VNIT</SelectItem>
                            <SelectItem value="Raisoni">Raisoni</SelectItem>
                            <SelectItem value="Jhulelal Institute of Technology, Lonara">Jhulelal Institute of Technology, Lonara</SelectItem>
                        </SelectContent>
                    </Select>
                  )}
                />
                {errors.college && <p className="text-red-500 text-sm mt-1">{errors.college.message}</p>}
              </div>
              
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Finding...</>
                ) : (
                  <><Sparkles className="mr-2 h-4 w-4" /> Find My Match</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
            <h2 className="text-2xl font-headline font-semibold mb-4">Your Top Matches</h2>
          {isLoading && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-lg font-semibold">Our AI is finding your future roommate...</p>
                <p className="text-muted-foreground">This may take a moment.</p>
            </div>
          )}
          {error && <p className="text-red-500">{error}</p>}
          
          {!isLoading && !matches && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-semibold">Your matches will appear here</p>
                <p className="text-muted-foreground">Fill out the questionnaire to get started!</p>
            </div>
          )}

          {matches && (
            <div className="space-y-4">
              {matches.matches.map((match, index) => (
                <Card key={index} className="overflow-hidden">
                    <CardHeader className="flex flex-row items-center gap-4 bg-muted/30">
                        <Avatar className="h-16 w-16 border-2 border-background shadow-sm">
                            <AvatarImage src={placeholderImages.avatars[index+3]} data-ai-hint="student portrait" />
                            <AvatarFallback>{match.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="font-headline text-xl">{match.name}</CardTitle>
                            {match.college && (
                                <CardDescription className="flex items-center gap-2">
                                    <School className="h-4 w-4" /> {match.college}
                                </CardDescription>
                            )}
                        </div>
                    </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-4">
                        <div className="flex items-center gap-2"><CompatibilityBadge level={match.cleanlinessCompatibility} /> <span>Cleanliness</span></div>
                        <div className="flex items-center gap-2"><CompatibilityBadge level={match.noiseLevelCompatibility} /> <span>Noise Level</span></div>
                        <div className="flex items-center gap-2"><CompatibilityBadge level={match.studyHabitsCompatibility} /> <span>Study Habits</span></div>
                        <div className="flex items-center gap-2"><CompatibilityBadge level={match.interestsCompatibility} /> <span>Interests</span></div>
                        <div className="flex items-center gap-2"><CompatibilityBadge level={match.sleepScheduleCompatibility} /> <span>Sleep Schedule</span></div>
                    </div>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <h4 className="font-semibold mb-2 flex items-center">
                                    AI Notes <Info className="h-4 w-4 ml-2 text-muted-foreground" />
                                </h4>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Additional insights from our AI matching model.</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <p className="text-sm text-muted-foreground italic border-l-2 pl-3">
                      {match.additionalNotes}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <ContactDialog roommateName={match.name} />
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

    