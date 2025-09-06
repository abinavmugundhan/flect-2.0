
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { disasterPrediction } from "@/ai/flows/disaster-prediction-flow";
import { DisasterType } from "@/lib/types";
import { AiPredictionForm, FormSchema } from "@/components/disaster/ai-prediction-form";
import { AiPredictionResult, PredictionResult } from "@/components/disaster/ai-prediction-result";

export function AiPredictionCard({ disasterType }: { disasterType: DisasterType }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      disasterType: disasterType,
      location: "",
      relevantData: "",
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const prediction = await disasterPrediction(values);
      let chartData = [];
      try {
        chartData = JSON.parse(prediction.chartData);
      } catch (e) {
        console.error("Failed to parse chart data", e);
        toast({
            variant: "destructive",
            title: "AI Error",
            description: "The AI returned invalid chart data. Please try again.",
        });
      }
      setResult({ description: prediction.description, chartData });
    } catch (error) {
      console.error("Prediction failed:", error);
      toast({
        variant: "destructive",
        title: "Prediction Failed",
        description: "An error occurred while generating the prediction.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">AI-Powered Prediction</CardTitle>
        <CardDescription>
          Use our AI to forecast potential disaster impacts based on real-time data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AiPredictionForm form={form} onSubmit={onSubmit} loading={loading} disasterType={disasterType} />
      </CardContent>
      {result && (
        <CardFooter className="flex-col items-start gap-4">
            <AiPredictionResult result={result} />
        </CardFooter>
      )}
    </Card>
  );
}
