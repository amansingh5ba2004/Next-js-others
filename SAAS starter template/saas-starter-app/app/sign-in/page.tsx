import React, { useState } from 'react';
import { useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from "@/components/ui/button" ;
import { Input } from "@/components/ui/input" ;
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card" ;
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";



function SignIn() {
const [emailaddress, setEmailAddress] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState('');
const [showPassword, setShowPassword] = useState(false);
const { isLoaded , signIn , setActive} = useSignIn();
const router = useRouter();

if(!isLoaded){
    return null ;
}

async function submit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if(!isLoaded){
    return null ;
}

try {
    const result = await signIn.create({
      identifier: emailaddress, password
    });

    if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
      // Redirect to the dashboard or home page after successful sign-in
      router.push('/dashboard');
    } else {
        console.log(JSON.stringify(result, null, 2));
        // Handle other sign-in states (e.g., needs two-factor authentication)
    }
    

} catch (err:any) {
    console.error("Sign-in error:", err.errors[0].message);
    // Handle sign-in error (e.g., show an alert)
    setError(err.errors[0].message);
}

}
  return (
    <div className='flex items-center justify-center min-h-screen bg-background'>
      <Card className='w-full max-w-md'>
                <CardHeader>
                    <CardTitle className='text-2xl font-bold text-center'>Sign In</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className='space-y-4'>
                        <div className='space-y-2'>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={emailaddress}
                                onChange={(e) => setEmailAddress(e.target.value)}
                                required
                            />
                        </div>
                        <div className='space-y-2'>
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button type='button'
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2 top-1/2 transform -translate-y-1/2"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-4 text-gray-500" />
                                    ) : (
                                    <Eye className="h-5 w-4 text-gray-500 " />
                                    )}
                            </button>
                            </div>
                        </div>
                        {error && (
                            <Alert variant="destructive">
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <Button type="submit" className='w-full'>
                            Sign In
                            </Button>
                    </form>
                </CardContent>
                <CardFooter className='flex flex-col items-center space-y-2'>
                    <p className='text-sm text-muted-foreground'>
                        Don&apos;t have an account?{' '}
                        <Link href="/sign-up" className='text-primary hover:underline'>
                            Sign Up
                        </Link>
                    </p>
                </CardFooter>
      </Card>
    </div>
  );

}

export default SignIn;