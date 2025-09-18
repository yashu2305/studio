
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Mail, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { mockDb, addUserToDb } from "@/lib/data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { Logo } from "@/components/logo";
import type { User } from "@/lib/types";
import placeholderImages from '@/lib/placeholder-images.json';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24" height="24" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.99,34.556,44,29.865,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);


export default function AuthPage() {
    const [loginEmail, setLoginEmail] = React.useState("student@example.com");
    const [loginPassword, setLoginPassword] = React.useState("password");
    
    const [signupName, setSignupName] = React.useState("");
    const [signupEmail, setSignupEmail] = React.useState("");
    const [signupPassword, setSignupPassword] = React.useState("");
    const [signupRole, setSignupRole] = React.useState<User["role"]>("student");

    const [isLoading, setIsLoading] = React.useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState("signin");
    
    const router = useRouter();
    const { toast } = useToast();

    const getDashboardUrlForRole = (role: User['role']): string => {
        switch (role) {
            case 'owner':
                return "/dashboard/owner";
            case 'admin':
                return "/dashboard/admin";
            case 'student':
            default:
                return "/hostel-search";
        }
    }

    const handleLoginSuccess = (role: User['role']) => {
        const redirectUrl = getDashboardUrlForRole(role);
        toast({ title: "Login Successful!", description: `Redirecting to your dashboard...` });
        router.push(redirectUrl);
    }
    
    const handleLogin = async (firebaseUser: FirebaseUser) => {
        // Find user in our mock DB.
        const userData = mockDb.users.find(u => u.email === firebaseUser.email);
        
        if (userData) {
            handleLoginSuccess(userData.role);
        } else {
            // If user is not in DB (e.g., first-time Google sign-in), add them as a student
            addUserToDb({ email: firebaseUser.email!, role: 'student' });
            handleLoginSuccess('student');
        }
    }

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
            await handleLogin(userCredential.user);
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "Login Failed",
                description: "Invalid email or password. Please try again.",
            })
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            const userCredential = await signInWithPopup(auth, provider);
            await handleLogin(userCredential.user);
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "Google Login Failed",
                description: error.code || error.message || "An unknown error occurred.",
            })
        } finally {
            setIsGoogleLoading(false);
        }
    }

     const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, signupEmail, signupPassword);
            
            // Add the new user to our mock database so we can retrieve their role on login
            addUserToDb({
                email: userCredential.user.email!,
                role: signupRole,
            });

            toast({
                title: "Registration Successful!",
                description: "Please sign in with your new account.",
            });
            
            // Switch to sign in tab and clear signup form
            setActiveTab("signin");
            setLoginEmail(signupEmail); // Pre-fill login email
            setLoginPassword("");
            setSignupName("");
            setSignupEmail("");
            setSignupPassword("");
            setSignupRole("student");

        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "Registration Failed",
                description: error.message || "An unknown error occurred.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-background">
            <div className="lg:w-1/2 flex flex-col items-center justify-center p-8">
                 <div className="absolute top-8 left-8">
                    <Link href="/" className="flex items-center gap-2">
                        <Logo />
                    </Link>
                </div>
                <div className="w-full max-w-md">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <Card className="shadow-none border-none bg-transparent">
                            <CardContent className="p-0">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="signin">Sign In</TabsTrigger>
                                    <TabsTrigger value="signup">Sign Up</TabsTrigger>
                                </TabsList>
                                <div className="mt-6 text-center">
                                    <h2 className="text-2xl font-bold font-headline">Welcome</h2>
                                    <p className="text-muted-foreground">Sign in to your account or create a new one</p>
                                </div>
                                
                                <TabsContent value="signin">
                                    <form onSubmit={handleEmailLogin} className="space-y-4 mt-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="login-email">Email</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                                <Input id="login-email" type="email" placeholder="Enter your email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required className="pl-10"/>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="login-password">Password</Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                                <Input id="login-password" type="password" placeholder="Enter your password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required className="pl-10"/>
                                            </div>
                                        </div>
                                        <Button type="submit" className="w-full bg-gradient-to-r from-green-500 to-teal-400 text-white" disabled={isLoading || isGoogleLoading}>
                                            {isLoading ? <Loader2 className="animate-spin" /> : "Sign In"}
                                        </Button>
                                    </form>
                                    
                                    <div className="relative my-6">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-background px-2 text-muted-foreground">OR CONTINUE WITH</span>
                                        </div>
                                    </div>
                                    
                                    <Button variant="outline" className="w-full" onClick={handleGoogleLogin} type="button" disabled={isLoading || isGoogleLoading}>
                                        {isGoogleLoading ? (
                                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...</>
                                        ) : (
                                            <><GoogleIcon className="mr-2" /> Sign in with Google</>
                                        )}
                                    </Button>
                                </TabsContent>
                                
                                <TabsContent value="signup">
                                    <form onSubmit={handleRegister} className="space-y-4 mt-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="signup-name">Full Name</Label>
                                            <Input id="signup-name" type="text" placeholder="Enter your full name" value={signupName} onChange={e => setSignupName(e.target.value)} required />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="signup-email">Email</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                                <Input id="signup-email" type="email" placeholder="Enter your email" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} required className="pl-10"/>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="signup-password">Password</Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                                <Input id="signup-password" type="password" placeholder="Create a password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} required className="pl-10"/>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="role">I am a...</Label>
                                            <Select value={signupRole} onValueChange={(value) => setSignupRole(value as User["role"])}>
                                                <SelectTrigger id="role">
                                                    <SelectValue placeholder="Select your role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="student">Student</SelectItem>
                                                    <SelectItem value="owner">Hostel Owner</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button type="submit" className="w-full bg-gradient-to-r from-green-500 to-teal-400 text-white" disabled={isLoading}>
                                            {isLoading ? <Loader2 className="animate-spin" /> : "Sign Up"}
                                        </Button>
                                    </form>
                                </TabsContent>
                            </CardContent>
                        </Card>
                    </Tabs>
                </div>
            </div>
            <div className="hidden lg:block lg:w-1/2 relative">
                <Image 
                    src={placeholderImages.auth.background}
                    alt="Students studying"
                    fill
                    className="object-cover"
                    data-ai-hint="students studying"
                />
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="absolute bottom-10 left-10 text-white">
                    <h3 className="text-3xl font-bold">"A home away from home."</h3>
                    <p className="mt-2 text-lg">Find your community and focus on what matters most - your studies.</p>
                </div>
            </div>
        </div>
    );
}

    