
"use client";

import { useEffect } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DisasterType } from "@/lib/types";


export const FormSchema = z.object({
  disasterType: z.enum(["Flood", "Landslide", "Earthquake", "Cyclone", "Tsunami", "Forest Fire", "Chemical Spill"]),
  location: z.string().min(2, "Location is required."),
  relevantData: z.string().min(10, "Please provide some relevant data."),
});

interface AiPredictionFormProps {
    form: UseFormReturn<z.infer<typeof FormSchema>>;
    onSubmit: (values: z.infer<typeof FormSchema>) => void;
    loading: boolean;
    disasterType: DisasterType;
}

export function AiPredictionForm({ form, onSubmit, loading, disasterType }: AiPredictionFormProps) {
  
  useEffect(() => {
    form.reset({
      disasterType: disasterType,
      location: '',
      relevantData: '',
    });

    if (disasterType === 'Flood') {
      form.setValue('location', 'Chennai, Tamil Nadu');
      form.setValue('relevantData', '24-hour rainfall: 150mm, Adyar river level: 2.1m');
    } else if (disasterType === 'Earthquake') {
        form.setValue('location', 'Coimbatore, Tamil Nadu');
        form.setValue('relevantData', 'Minor tremors reported in the last 48 hours.');
    } else if (disasterType === 'Cyclone') {
        form.setValue('location', 'Nagapattinam, Tamil Nadu');
        form.setValue('relevantData', 'Cyclone warning issued, wind speeds expected to reach 120 km/h.');
    } else if (disasterType === 'Forest Fire') {
        form.setValue('location', 'Nilgiris District');
        form.setValue('relevantData', 'High temperatures (38°C) and dry conditions reported. Wind at 15 km/h.');
    } else if (disasterType === 'Chemical Spill') {
        form.setValue('location', 'Manali Industrial Zone, Chennai');
        form.setValue('relevantData', 'Reports of an ammonia gas leak from a fertilizer plant. Wind direction: North-East.');
    } else {
        form.setValue('location', '');
        form.setValue('relevantData', '');
    }
  }, [disasterType, form]);


  return (
    <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
            control={form.control}
            name="disasterType"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Disaster Type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select a disaster type" />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    <SelectItem value="Flood">Flood</SelectItem>
                    <SelectItem value="Landslide">Landslide</SelectItem>
                    <SelectItem value="Earthquake">Earthquake</SelectItem>
                    <SelectItem value="Cyclone">Cyclone</SelectItem>
                    <SelectItem value="Tsunami">Tsunami</SelectItem>
                    <SelectItem value="Forest Fire">Forest Fire</SelectItem>
                    <SelectItem value="Chemical Spill">Chemical Spill</SelectItem>
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                <Input placeholder="e.g., Chennai, Tamil Nadu" {...field} />
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="relevantData"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Relevant Data</FormLabel>
                <FormControl>
                <Textarea
                    placeholder="e.g., 24-hour rainfall: 150mm, river level: 2.1m"
                    {...field}
                />
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />
        <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
            <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Prediction...
            </>
            ) : (
            "Generate Prediction"
            )}
        </Button>
        </form>
    </Form>
  );
}
