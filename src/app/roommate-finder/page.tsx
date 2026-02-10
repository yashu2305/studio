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
import { Input } from "@/components/ui/input";
import { RoommateMatchOutput } from "@/ai/flows/roommate-match";
import { Loader2, Users, Sparkles, Check, School, Activity, Heart, SearchX, RefreshCcw } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useCollection } from "@/firebase"
import { collection, query, where, doc, setDoc } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/use-memo-firebase"
import { useToast } from "@/hooks/use-toast";

const questionnaireSchema = z.object({
  cleanliness: z.string().min(1, "Required"),
  noiseLevel: z.string().min(1, "Required"),
  studyHabits: z.string().min(1, "Required"),
  interests: z.string().min(1, "Required"),
  sleepSchedule: z.string().min(1, "Required"),
  college: z.string().min(1, "Required"),
});

type QuestionnaireForm = z.infer<typeof questionnaireSchema>;

const CompatibilityBadge = ({ level }: { level: string }) => {
    const levelLower = level.toLowerCase();
    let color = "bg-muted text-muted-foreground";
    if (levelLower === 'high') color = "bg-green-100 text-green-700 border-green-200";
    if (levelLower === 'medium') color = "bg-yellow-100 text-yellow-700 border-yellow-200";
    if (levelLower === 'low') color = "bg-red-100 text-red-700 border-red-200";

    return <Badge variant="outline" className={`text-[8px] font-black uppercase px-1.5 h-4 ${color}`}>{level}</Badge>
}

const FALLBACK_CANDIDATES = [
    {
        uid: "demo-rohan",
        name: "Rohan Patel",
        college: "Jhulelal Institute (JIT)",
        preferences: {
            cleanliness: "Very important",
            noiseLevel: "Moderate",
            studyHabits: "Regular study schedule",
            interests: "Gaming, Music, Reading",
            sleepSchedule: "Flexible"
        }
    },
    {
        uid: "demo-sneha",
        name: "Sneha Reddy",
        college: "G.H. Raisoni",
        preferences: {
            cleanliness: "Very important",
            noiseLevel: "Social",
            studyHabits: "Regular study schedule",
            interests: "Gaming, Music, Reading",
            sleepSchedule: "Flexible"
        }
    },
    {
        uid: "demo-priya",
        name: "Priya Sharma",
        college: "VNIT",
        preferences: {
            cleanliness: "Very important",
            noiseLevel: "Quiet",
            studyHabits: "Regular study schedule",
            interests: "Reading, Art, Yoga",
            sleepSchedule: "Early bird"
        }
    },
    {
        uid: "demo-amit",
        name: "Amit Kumar",
        college: "VNIT",
        preferences: {
            cleanliness: "Somewhat important",
            noiseLevel: "Moderate",
            studyHabits: "Study as needed",
            interests: "Photography, Hiking",
            sleepSchedule: "Flexible"
        }
    },
    {
        uid: "demo-ananya",
        name: "Ananya Desai",
        college: "G.H. Raisoni",
        preferences: {
            cleanliness: "Very important",
            noiseLevel: "Quiet",
            studyHabits: "Regular study schedule",
            interests: "Baking, Literature",
            sleepSchedule: "Early bird"
        }
    },
    {
        uid: "demo-vikram",
        name: "Vikram Singh",
        college: "Jhulelal Institute (JIT)",
        preferences: {
            cleanliness: "Not important",
            noiseLevel: "Social",
            studyHabits: "Prefer to study in groups",
            interests: "Football, E-sports",
            sleepSchedule: "Night owl"
        }
    }
];

export default function RoommateFinderPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [matches, setMatches] = React.useState<RoommateMatchOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const hasAutoSeeded = React.useRef(false);

  const usersQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "users"), where("role", "==", "student"));
  }, [db, user]);

  const { data: allStudents, loading: usersLoading } = useCollection<any>(usersQuery);

  React.useEffect(() => {
    if (!usersLoading && allStudents !== null && db && user && !hasAutoSeeded.current) {
        const others = allStudents.filter((s: any) => s.id !== user.uid);
        if (others.length <= 1) { // Seed if empty or only current user
            hasAutoSeeded.current = true;
            FALLBACK_CANDIDATES.forEach(s => {
                const { uid, ...data } = s;
                setDoc(doc(db, "users", uid), { ...data, role: 'student' }, { merge: true }).catch(() => {});
            });
        }
    }
  }, [allStudents, usersLoading, db, user]);

  const { control, handleSubmit } = useForm<QuestionnaireForm>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: { 
        cleanliness: "Very important", 
        noiseLevel: "Moderate", 
        studyHabits: "Regular study schedule", 
        interests: "Gaming, Music, Reading", 
        sleepSchedule: "Flexible", 
        college: "VNIT" 
    }
  });

  const onSubmit = async (data: QuestionnaireForm) => {
    if (!user || !db) return;
    setIsLoading(true);
    setError(null);
    setMatches(null);

    try {
        // 1. Sync User Profile
        await setDoc(doc(db, "users", user.uid), { 
            preferences: data,
            college: data.college 
        }, { merge: true });

        // 2. Prepare Candidates
        const dbCandidates = allStudents
            ? allStudents
                .filter((s: any) => s.id !== user.uid && s.preferences)
                .map((s: any) => ({
                    uid: String(s.id),
                    name: String(s.name || "Student"),
                    college: String(s.college || "Nagpur University"),
                    preferences: {
                        cleanliness: String(s.preferences.cleanliness || "Somewhat important"),
                        noiseLevel: String(s.preferences.noiseLevel || "Moderate"),
                        studyHabits: String(s.preferences.studyHabits || "Regular study schedule"),
                        interests: String(s.preferences.interests || "General"),
                        sleepSchedule: String(s.preferences.sleepSchedule || "Flexible"),
                    }
                }))
            : [];

        // Ensure we always have candidates for demonstration
        const uniqueIds = new Set(dbCandidates.map(c => c.uid));
        const finalCandidates = [...dbCandidates];
        
        FALLBACK_CANDIDATES.forEach(f => {
            if (!uniqueIds.has(f.uid)) {
                finalCandidates.push(f);
            }
        });

        // 3. Perform Matching
        const result = await findRoommateMatches({ 
            userPreferences: {
                ...data,
                cleanliness: String(data.cleanliness),
                noiseLevel: String(data.noiseLevel),
                studyHabits: String(data.studyHabits),
                interests: String(data.interests),
                sleepSchedule: String(data.sleepSchedule),
                college: String(data.college)
            }, 
            candidates: finalCandidates 
        });
        
        if (!result || !result.matches || result.matches.length === 0) {
            setError("No compatible roommates found in the live pool. Try adjusting your preferences.");
        } else {
            setMatches(result);
            toast({ title: "Matching Complete", description: `Found ${result.matches.length} compatible partners.` });
        }
    } catch (e) {
        console.error("Match Action Error:", e);
        setError("Unable to process matches. Please try refreshing the page.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] bg-muted/[0.03]">
        <header className="p-8 border-b bg-card shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
                <h1 className="text-3xl font-headline font-black text-primary tracking-tight">Smart Matcher</h1>
                <p className="text-muted-foreground text-sm font-medium">AI-powered roommate discovery for Nagpur students.</p>
            </div>
            <Badge variant="secondary" className="flex items-center gap-2 h-9 px-4 rounded-full border-primary/10">
                <Activity className="h-3 w-3 text-green-500 animate-pulse" /> 
                <span className="font-black text-[10px] uppercase tracking-widest">
                    Community Active: {Math.max(6, allStudents?.filter((s: any) => s.preferences).length || 0)} Students
                </span>
            </Badge>
        </header>

      <main className="flex-1 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
            <aside className="lg:col-span-4 border-r bg-card/50 overflow-y-auto p-8">
                <Card className="border-primary/5 shadow-xl rounded-3xl overflow-hidden bg-card">
                    <CardHeader className="bg-muted/5 border-b p-6">
                        <CardTitle className="text-lg font-black text-primary flex items-center gap-2">
                            <Users className="h-5 w-5" /> My Lifestyle Profile
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Select Your College</Label>
                                    <Controller name="college" control={control} render={({ field }) => (
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <SelectTrigger className="h-11 rounded-xl border-primary/10 shadow-sm"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="VNIT">VNIT Nagpur</SelectItem>
                                                <SelectItem value="G.H. Raisoni">G.H. Raisoni</SelectItem>
                                                <SelectItem value="Jhulelal Institute (JIT)">Jhulelal Institute (JIT)</SelectItem>
                                                <SelectItem value="YCCE">YCCE Nagpur</SelectItem>
                                                <SelectItem value="Other">Other / Nagpur University</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Cleanliness Priority</Label>
                                    <Controller name="cleanliness" control={control} render={({ field }) => (
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <SelectTrigger className="h-11 rounded-xl border-primary/10 shadow-sm"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Very important">Very important</SelectItem>
                                                <SelectItem value="Somewhat important">Somewhat important</SelectItem>
                                                <SelectItem value="Not important">Not important</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Study Habits</Label>
                                    <Controller name="studyHabits" control={control} render={({ field }) => (
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <SelectTrigger className="h-11 rounded-xl border-primary/10 shadow-sm"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Regular study schedule">Strict & Regular</SelectItem>
                                                <SelectItem value="Study as needed">Flexible / Before Exams</SelectItem>
                                                <SelectItem value="Prefer to study in groups">Group Oriented</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Sleep Schedule</Label>
                                    <Controller name="sleepSchedule" control={control} render={({ field }) => (
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <SelectTrigger className="h-11 rounded-xl border-primary/10 shadow-sm"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Early bird">Early Bird</SelectItem>
                                                <SelectItem value="Night owl">Night Owl</SelectItem>
                                                <SelectItem value="Flexible">Flexible / Irregular</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Interests</Label>
                                    <Controller name="interests" control={control} render={({ field }) => (
                                        <Input {...field} className="h-11 rounded-xl border-primary/10 shadow-sm" placeholder="Gaming, Coding, Music..." />
                                    )} />
                                </div>
                            </div>

                            <Button type="submit" disabled={isLoading || usersLoading} className="w-full h-12 font-black shadow-lg bg-primary text-primary-foreground group">
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />}
                                Match Me Now
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </aside>

            <section className="lg:col-span-8 overflow-y-auto p-8 sm:p-12">
                <div className="max-w-3xl mx-auto space-y-8">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center py-32 text-center gap-6">
                            <div className="relative">
                                <Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
                                <Sparkles className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xl font-black text-primary tracking-tight">Scanning Community...</p>
                                <p className="text-sm font-medium text-muted-foreground">Finding compatible roommates from VNIT, GH Raisoni, and Jhulelal.</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-10 bg-destructive/5 border-2 border-dashed border-destructive/20 rounded-3xl text-center space-y-4">
                            <SearchX className="h-10 w-10 text-destructive mx-auto opacity-40" />
                            <p className="text-destructive font-black text-lg">{error}</p>
                            <Button variant="outline" className="h-10 rounded-xl" onClick={() => window.location.reload()}>
                                <RefreshCcw className="mr-2 h-4 w-4" /> Reset Engine
                            </Button>
                        </div>
                    )}

                    {!isLoading && !matches && !error && (
                        <div className="flex flex-col items-center justify-center py-32 text-center bg-card rounded-3xl border-2 border-dashed border-primary/5 shadow-sm space-y-6">
                            <Users className="h-16 w-16 text-muted-foreground/10" />
                            <div className="space-y-2">
                                <p className="text-lg font-black text-primary">Your matches will appear here</p>
                                <p className="text-xs font-medium text-muted-foreground max-w-xs mx-auto">Complete your lifestyle profile on the left to scan the Student Nest community.</p>
                            </div>
                        </div>
                    )}

                    {matches && matches.matches.length > 0 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="flex items-center gap-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                <h2 className="text-2xl font-headline font-black text-primary">Found {matches.matches.length} Compatibility Matches</h2>
                            </div>
                            <div className="space-y-6">
                                {matches.matches.map((match, i) => (
                                    <Card key={i} className="overflow-hidden border-primary/5 shadow-xl hover:shadow-2xl transition-all duration-500 rounded-3xl group">
                                        <CardHeader className="flex flex-row items-center gap-6 bg-muted/5 p-6 sm:p-8">
                                            <div className="relative">
                                                <Avatar className="h-16 w-16 sm:h-20 sm:w-20 border-4 border-background shadow-lg">
                                                    <AvatarFallback className="bg-primary/5 text-primary font-black text-2xl uppercase">
                                                        {match.name[0]}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="absolute -bottom-1 -right-1 h-8 w-8 bg-green-500 rounded-full border-4 border-background flex items-center justify-center shadow-sm">
                                                    <Check className="h-4 w-4 text-white" />
                                                </div>
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                                    <CardTitle className="text-2xl font-black text-primary tracking-tight">{match.name}</CardTitle>
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-3xl font-black text-primary tracking-tighter">{match.overallScore}%</span>
                                                        <span className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Match Score</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-black text-[9px] h-5 px-2">
                                                        <School className="h-3 w-3 mr-1" /> {match.college}
                                                    </Badge>
                                                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Active Member</span>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-6 sm:p-8 space-y-6">
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                                {[
                                                    { label: "Cleanliness", level: match.cleanlinessCompatibility },
                                                    { label: "Noise", level: match.noiseLevelCompatibility },
                                                    { label: "Study Habits", level: match.studyHabitsCompatibility },
                                                    { label: "Interests", level: match.interestsCompatibility },
                                                    { label: "Sleep", level: match.sleepScheduleCompatibility },
                                                ].map((stat, idx) => (
                                                    <div key={idx} className="p-3 bg-muted/20 rounded-2xl border border-primary/5 flex flex-col gap-1">
                                                        <p className="text-[8px] font-black uppercase text-muted-foreground tracking-tighter">{stat.label}</p>
                                                        <CompatibilityBadge level={stat.level} />
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="p-5 bg-primary/[0.03] border border-primary/5 rounded-2xl relative">
                                                <div className="absolute top-0 left-0 h-full w-1 bg-primary rounded-l-2xl" />
                                                <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-2 flex items-center gap-2">
                                                    <Sparkles className="h-3 w-3" /> AI Insight
                                                </p>
                                                <p className="text-xs font-medium text-muted-foreground leading-relaxed italic">"{match.additionalNotes}"</p>
                                            </div>
                                        </CardContent>
                                        <CardFooter className="bg-muted/5 border-t p-6 sm:p-8 flex gap-4">
                                            <Button className="flex-1 h-12 font-black shadow-md rounded-2xl bg-primary text-primary-foreground group-hover:bg-primary/90">
                                                <Check className="mr-2 h-4 w-4" /> Connect with {match.name.split(' ')[0]}
                                            </Button>
                                            <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-primary/10 shadow-sm text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors">
                                                <Heart className="h-5 w-5" />
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
      </main>
    </div>
  );
}
