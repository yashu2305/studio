
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useFirestore } from "@/firebase";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, User } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24" height="24" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.99,34.556,44,29.865,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);

export default function LoginPage() {
    const [email, setEmail] = React.useState("student@example.com");
    const [password, setPassword] = React.useState("password");
    const [role, setRole] = React.useState("owner");
    const [isLoading, setIsLoading] = React.useState(false);
    const router = useRouter();
    const { toast } = useToast();
    const auth = useAuth();
    const db = useFirestore();

    const handleLoginSuccess = (user: User | null) => {
        if (!user || !db) return;
        
        const userRef = doc(db, "users", user.uid);
        const userData = {
            name: user.displayName || email.split('@')[0] || "User",
            email: user.email,
            role: role,
            favorites: { hostels: [], messes: [] }
        };

        setDoc(userRef, userData, { merge: true }).catch(async (error) => {
            if (error.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: userRef.path,
                    operation: 'update',
                    requestResourceData: userData
                });
                errorEmitter.emit('permission-error', permissionError);
            }
        });

        const redirectUrl = role === 'owner' ? "/dashboard/owner" : role === 'admin' ? "/dashboard/admin" : "/dashboard/student";
        toast({ title: "Login Successful", description: "Loading your dashboard..." });
        router.push(redirectUrl);
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth) return;
        setIsLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            handleLoginSuccess(userCredential.user);
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "Authentication Failed",
                description: error.message || "Please check your credentials.",
            })
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        if (!auth) return;
        setIsLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            const userCredential = await signInWithPopup(auth, provider);
            handleLoginSuccess(userCredential.user);
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "Google Login Failed",
                description: "Social authentication is currently unavailable.",
            })
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-sm shadow-2xl border-primary/5">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-headline font-black text-primary">Student Nest</CardTitle>
                    <CardDescription>Enter your account details to continue.</CardDescription>
                </CardHeader>
                <form onSubmit={handleLogin}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="owner@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Login Type</Label>
                            <Select value={role} onValueChange={setRole}>
                                <SelectTrigger className="bg-background">
                                    <SelectValue placeholder="Choose Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="owner">Hostel Owner</SelectItem>
                                    <SelectItem value="student">Student</SelectItem>
                                    <SelectItem value="admin">Platform Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                    <CardFooter className="flex-col gap-4">
                        <Button type="submit" className="w-full h-11 font-bold shadow-sm" disabled={isLoading}>
                             {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
                        </Button>
                        <div className="relative w-full py-2">
                            <Separator />
                            <span className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 bg-card px-2 text-[10px] font-black text-muted-foreground uppercase">OR</span>
                        </div>
                        <Button variant="outline" className="w-full h-11" onClick={handleGoogleLogin} type="button" disabled={isLoading}>
                             <GoogleIcon className="mr-2 h-4 w-4" /> Sign in with Google
                        </Button>
                        <p className="text-xs text-center text-muted-foreground mt-2">
                            Don't have an account? <Link href="/register" className="text-primary font-black hover:underline">Register Now</Link>
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
