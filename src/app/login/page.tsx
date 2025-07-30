"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
    const [role, setRole] = React.useState("student");
    const [email, setEmail] = React.useState("student@example.com");
    const [password, setPassword] = React.useState("password");
    const [isLoading, setIsLoading] = React.useState(false);
    const router = useRouter();
    const { toast } = useToast();

    React.useEffect(() => {
        if(role === 'student') {
            setEmail('student@example.com');
        } else if (role === 'owner') {
            setEmail('owner@example.com');
        } else {
            setEmail('admin@example.com');
        }
    }, [role]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // First, try to log in.
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                const data = await res.json();
                toast({ title: "Login Successful!", description: "Redirecting to your dashboard..." });
                router.push(`/dashboard/${data.role}`);
                return;
            }
            
            // If login fails, maybe the user doesn't exist. Let's try to register them.
            if (res.status === 400) {
                 const registerRes = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: role.charAt(0).toUpperCase() + role.slice(1), email, password, role }),
                });

                if(registerRes.ok) {
                    // Now try to log in again after successful registration
                     const finalLoginRes = await fetch("/api/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email, password }),
                    });
                     if (finalLoginRes.ok) {
                        const data = await finalLoginRes.json();
                        toast({ title: "Registration Successful!", description: "Redirecting to your dashboard..." });
                        router.push(`/dashboard/${data.role}`);
                        return;
                    }
                }
            }
            
            const errorData = await res.json();
            toast({
              variant: "destructive",
              title: "Login Failed",
              description: errorData.error || "An unknown error occurred.",
            })

        } catch (error) {
             toast({
              variant: "destructive",
              title: "Uh oh! Something went wrong.",
              description: "There was a problem with your request.",
            })
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Login</CardTitle>
                    <CardDescription>Select your role and enter your credentials to access your dashboard. Demo users are created automatically.</CardDescription>
                </CardHeader>
                <form onSubmit={handleLogin}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="role">I am a...</Label>
                            <Select value={role} onValueChange={setRole}>
                                <SelectTrigger id="role">
                                    <SelectValue placeholder="Select your role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="student">Student</SelectItem>
                                    <SelectItem value="owner">Hostel Owner</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="user@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                             {isLoading ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait...</>
                            ) : (
                                <><LogIn className="mr-2 h-4 w-4" /> Login</>
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
