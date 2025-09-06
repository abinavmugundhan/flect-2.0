
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Send, CheckCircle } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { submitVolunteerApplication } from '@/ai/flows/volunteer-application-flow';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const FormSchema = z.object({
  name: z.string().min(2, "Name is required."),
  contact: z.string().email("Please enter a valid email."),
  skills: z.string().min(5, "Please list at least one skill."),
  availability: z.enum(['weekdays', 'weekends', 'flexible'], {
    required_error: "Please select your availability."
  }),
});

export default function VolunteerPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            name: user?.displayName || "",
            contact: user?.email || "",
            skills: "",
            availability: undefined,
        },
    });

    async function onSubmit(values: z.infer<typeof FormSchema>) {
        setLoading(true);
        try {
            const result = await submitVolunteerApplication(values);
            if (result.success) {
                setSubmitted(true);
                toast({
                    title: "Application Submitted!",
                    description: "Thank you for your interest in volunteering.",
                });
            } else {
                 toast({
                    variant: "destructive",
                    title: "Submission Failed",
                    description: result.message,
                });
            }
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error",
                description: "An unexpected error occurred.",
            });
        } finally {
            setLoading(false);
        }
    }

    if (submitted) {
        return (
             <div className="max-w-2xl mx-auto">
                <PageHeader title="Thank You!" description="Your application has been received." />
                <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertTitle>Submission Successful</AlertTitle>
                    <AlertDescription>
                       <p className="mb-4">We have received your application and it is now pending review. You will be notified by email once a decision has been made. We appreciate your willingness to help!</p>
                       <h3 className="font-semibold mb-2">Volunteer Guidelines:</h3>
                       <ul className="list-disc list-inside text-xs space-y-1">
                           <li>Wait for official confirmation and instructions before taking any action.</li>
                           <li>Your safety is the first priority. Do not enter dangerous areas.</li>
                           <li>Follow the instructions of the team leader at all times.</li>
                           <li>Be respectful to the communities you are serving.</li>
                       </ul>
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    return (
        <>
            <PageHeader
                title="Volunteer With Us"
                description="Join our team of dedicated volunteers and make a difference."
            />

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Volunteer Application</CardTitle>
                    <CardDescription>
                        Fill out the form below to register as a volunteer. Our team will review your application.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                             <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter your full name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="contact"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Contact Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter your email" {...field} type="email" />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="skills"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Skills</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="e.g., First Aid Certified, Truck Driver, Medical Professional, Logistics..." {...field} />
                                    </FormControl>
                                     <FormDescription>
                                        List any skills that might be useful in a disaster situation.
                                     </FormDescription>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="availability"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Availability</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select your general availability" />
                                            </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="weekdays">Weekdays</SelectItem>
                                                <SelectItem value="weekends">Weekends</SelectItem>
                                                <SelectItem value="flexible">Flexible</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                                />
                            <Button type="submit" disabled={loading} className="w-full">
                                {loading ? (
                                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
                                ) : (
                                    <><Send className="mr-2 h-4 w-4" /> Submit Application</>
                                )}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </>
    )
}
