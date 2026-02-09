"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { findRoommateMatches } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RoommateMatchOutput } from "@/ai/flows/roommate-match";
import { Loader2, Users, Sparkles, Check, School, Activity } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge";
import placeholderImages from "@/app/lib/placeholder-images.json"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"

const questionnaireSchema = z.object({
  cleanliness: z.string().min(1),
  noiseLevel: z.string().min(1),
  studyHabits: z.string().min(1),
  interests: z.string().min(1),
  sleepSchedule: z.string().min(1),
  college: z.string().min(1),
});

type QuestionnaireForm = z.infer<typeof questionnaireSchema>;

export default function RoommateFinderPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [matches, setMatches] = React.useState<RoommateMatchOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const usersQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "users"), where("role", "==", "student"));
  }, [db, user]);

  const { data: allStudents, loading: usersLoading } = useCollection<any>(usersQuery);

  const { control, handleSubmit } = useForm<QuestionnaireForm>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: { cleanliness: "Somewhat important", noiseLevel: "Moderate", studyHabits: "Regular study schedule", interests: "Gaming, Reading", sleepSchedule: "Flexible", college: "VNIT" }
  });

  const onSubmit = async (data: QuestionnaireForm) => {
    if (!user || !allStudents) return;
    setIsLoading(true);
    setError(null);
    setMatches(null);

    const candidates = allStudents.filter((s: any) => s.id !== user.uid && s.preferences).map((s: any) => ({
        uid: s.id,
        name: s.name,
        college: s.college,
        preferences: s.preferences
    }));

    if (candidates.length === 0) {
        setError("No other students have preferences set yet.");
        setIsLoading(false);
        return;
    }

    try {
      const result = await findRoommateMatches({ userPreferences: data, candidates });
      setMatches(result);
    } catch (e) {
      setError("Failed to match.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
        <header className="bg-card border-b p-6 flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-headline font-bold text-primary tracking-tight">Roommate Match</h1>
                <p className="text-muted-foreground text-sm">Find real partners sharing your lifestyle.</p>
            </div>
            <Badge variant="outline" className="flex items-center gap-2"><Activity className="h-3 w-3" /> Live Users: {allStudents?.filter((s: any) => s.preferences).length || 0}</Badge>
        </header>
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="h-fit">
          <CardHeader><CardTitle>My Profile</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Label>Cleanliness</Label>
              <Controller name="cleanliness" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Very important">Very important</SelectItem><SelectItem value="Somewhat important">Somewhat important</SelectItem></SelectContent>
                </Select>
              )} />
              <Button type="submit" disabled={isLoading || usersLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Match Live Pool
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {isLoading && <div className="p-12 border-2 border-dashed rounded-lg text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /><p className="mt-4 font-semibold">Scanning community...</p></div>}
          {error && <div className="p-8 bg-destructive/10 text-destructive rounded-lg text-center font-medium">{error}</div>}
          {matches?.matches.map((match, i) => (
            <Card key={i} className="overflow-hidden border-primary/10">
                <CardHeader className="flex flex-row items-center gap-4 bg-muted/30">
                    <Avatar className="h-12 w-12 border-2 border-background"><AvatarFallback>{match.name[0]}</AvatarFallback></Avatar>
                    <div className="flex-1">
                        <div className="flex justify-between items-center"><CardTitle className="text-lg">{match.name}</CardTitle><p className="text-xl font-black text-primary">{match.overallScore}%</p></div>
                        <CardDescription className="flex items-center gap-1"><School className="h-3 w-3" /> {match.college}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground italic">"{match.additionalNotes}"</p>
                </CardContent>
                <CardFooter className="bg-muted/10 border-t p-3">
                    <Button className="w-full" size="sm"><Check className="mr-2 h-4 w-4" /> Connect</Button>
                </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}