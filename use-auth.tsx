
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { 
  onAuthStateChanged, 
  signOut, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  User
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useToast } from './use-toast';
import { SignUpData, SignInData, UserRole, FlectUser } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { sendAlertEmail } from '@/ai/flows/send-alert-email-flow';


interface AuthContextType {
  user: FlectUser | null;
  loading: boolean;
  signUpWithEmail: (data: SignUpData) => Promise<void>;
  signInWithEmail: (data: SignInData, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ROLE_STORAGE_KEY = 'flect_user_role';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<FlectUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
            const role = sessionStorage.getItem(ROLE_STORAGE_KEY) as UserRole | null;
            setUser({ ...currentUser, role: role ?? 'user' });
        } else {
            setUser(null);
        }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);


  const signUpWithEmail = async (data: SignUpData) => {
    setLoading(true);
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        await updateProfile(userCredential.user, { displayName: data.name });
        
        const role = 'user';
        sessionStorage.setItem(ROLE_STORAGE_KEY, role);
        setUser({ ...userCredential.user, role });
        
        // Send welcome email
        await sendAlertEmail({
          to: data.email,
          subject: "Welcome to ResQ AI!",
          html: `
            <h1>Welcome, ${data.name}!</h1>
            <p>Thank you for registering with ResQ AI, your AI-powered partner in disaster management.</p>
            <p>You can now log in to your account to access the dashboard, view live alerts, and use our other safety tools.</p>
            <p>Stay safe,<br/>The ResQ AI Team</p>
          `
        })

        toast({ title: "Success", description: "Account created successfully. A welcome email has been sent." });
        router.push('/dashboard');
    } catch (error: any) {
        console.error("Error during sign-up:", error);
        if (error.code === 'auth/email-already-in-use') {
            toast({ 
                variant: "destructive", 
                title: "Sign-up Failed", 
                description: "An account with this email already exists. Please sign in instead." 
            });
        } else {
            toast({ variant: "destructive", title: "Sign-up Error", description: error.message });
        }
    } finally {
        setLoading(false);
    }
  };

  const signInWithEmail = async (data: SignInData, role: UserRole) => {
      setLoading(true);
      try {
          const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);

          sessionStorage.setItem(ROLE_STORAGE_KEY, role);
          setUser({ ...userCredential.user, role });
          
          toast({ title: "Success", description: `Signed in as ${role === 'admin' ? 'an Admin' : 'a User'}.` });
          router.push('/dashboard');
      } catch (error: any) {
          console.error("Error during sign-in:", error);
           if (error.code === 'auth/invalid-credential') {
                toast({
                    variant: "destructive",
                    title: "Sign-in Failed",
                    description: "Invalid credentials. Please check your email and password."
                });
           } else {
               toast({ variant: "destructive", title: "Sign-in Error", description: error.message });
           }
      } finally {
        setLoading(false);
      }
  };

  const logout = async () => {
    setLoading(true);
    await signOut(auth);
    sessionStorage.removeItem(ROLE_STORAGE_KEY);
    setUser(null);
    router.push('/');
    toast({ title: "Success", description: "You have been logged out."});
    setLoading(false);
  };

  const value = { user, loading, signUpWithEmail, signInWithEmail, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!loading && !user && pathname !== '/') {
            router.push('/');
        }
    }, [user, loading, router, pathname]);

    if (loading) {
        return (
             <div className="flex items-center justify-center h-screen bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }

    if (!user && pathname !== '/') {
        // While waiting for redirect in useEffect
        return (
            <div className="flex items-center justify-center h-screen bg-background">
               <Loader2 className="h-12 w-12 animate-spin text-primary" />
           </div>
       ); 
    }
    
    // If user is logged in and tries to access the landing page, redirect to dashboard
    if (user && pathname === '/') {
        router.push('/dashboard');
        return (
             <div className="flex items-center justify-center h-screen bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    return <>{children}</>;
};
