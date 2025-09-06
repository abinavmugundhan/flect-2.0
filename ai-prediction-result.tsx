
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


export type PredictionResult = {
  description: string;
  chartData: any[];
};

interface AiPredictionResultProps {
    result: PredictionResult;
}

export function AiPredictionResult({ result }: AiPredictionResultProps) {
  return (
    <>
        <Alert>
            <AlertTitle className="font-headline">AI Analysis</AlertTitle>
            <AlertDescription>{result.description}</AlertDescription>
        </Alert>
        
        {result.chartData && result.chartData.length > 0 && (
        <div className="w-full h-80 mt-4">
        <h3 className="font-headline text-lg mb-2">Prediction Visualization</h3>
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={result.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                }}
                />
                <Legend />
                <Bar dataKey="value" fill="hsl(var(--primary))" />
            </BarChart>
            </ResponsiveContainer>
        </div>
        )}
    </>
  );
}
