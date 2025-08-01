import React, { useState } from 'react';
import { useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input" 
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";

function SignUp() {
  const { isLoaded, signUp , setActive } = useSignUp();
  const [emailaddress, setEmailaddress] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerifications, setPendingVerifications] = useState(false);
  const [code , setCode] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();   

  

  async function submit(e: React.FormEvent) {
   e.preventDefault();
   if(!isLoaded) {
    return ;
  }

    try {
      await signUp.create({
        emailAddress: emailaddress,
                      password
    }) 
    await  signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
    setPendingVerifications(true);
    }
     catch (error: unknown) {
      if (error instanceof Error && 'errors' in error) {
        const clerkError = error as { errors: { longMessage: string }[] };
        console.log(JSON.stringify(clerkError, null, 2));
        setError(clerkError.errors[0].longMessage || 'An error occurred');
      } else {
        console.error('Unexpected error:', error);
        setError('An unexpected error occurred');
      }
    }

  }

  async function onPressVerify(e: React.FormEvent) {
     e.preventDefault();
    if(!isLoaded) {
      return ;
    }

    try {
      const CompleteSignup = await signUp.attemptEmailAddressVerification({ code });
      if (CompleteSignup.status !== 'complete') {
       console.log(JSON.stringify(CompleteSignup, null, 2));
        setError('Verification failed. Please try again.');
      } 
      if (CompleteSignup.status === 'complete') {
        await setActive({ session: CompleteSignup.createdSessionId });
        router.push('/dashboard'); // Redirect to the home page after successful signup
      } 

    } catch (error: unknown) {
        console.log(JSON.stringify(error, null, 2));
        if (error instanceof Error && 'errors' in error) {
          const clerkError = error as { errors: { message: string }[] };
          setError(clerkError.errors[0].message || 'An error occurred during verification. Please try again.');
        } else {
          console.error('Unexpected error:', error);
          setError('An unexpected error occurred during verification.');
        }
    }

  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Sign Up </CardTitle>
          <CardDescription>Create your account to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          {!pendingVerifications ? (
          <form onSubmit={submit} className="space-y-4">  
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              required
              value={emailaddress}
              onChange={(e) => setEmailaddress(e.target.value)}
              placeholder="Enter your email address"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">    
              <Input
                id="password" 
                type={showPassword ? 'text' : 'password'}
                required
                value={password}      
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password" 
              />
           

          <button
            type="button"
            className="absolute right-2 top-1/2  -translate-y-1/2">
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-500" onClick={() => setShowPassword(false)} />
              ) : (
                <Eye className="h-5 w-5 text-gray-500" onClick={() => setShowPassword(true)} />
              )}
            </button>
             </div>
          </div> 
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}  
          <Button type="submit" className="w-full">
            Sign Up</Button>
          </form>
          ) : (
            <form onSubmit={onPressVerify} className="space-y-4">
              <div className='space-y-2'>
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter the verification code sent to your email"
                />
              </div>
              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full">
                Verify Email
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className='justify-center'>
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}  
              <Link href="/sign-in" className="font-medium text-blue-500 hover:underline">
                Sign In
              </Link>
              </p>     
        </CardFooter>
        </Card>
    </div>
  )
  }
  export default SignUp;