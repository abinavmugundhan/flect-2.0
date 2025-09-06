
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, MapPin, LocateFixed, ShieldQuestion } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { getSeismicData } from "@/ai/flows/seismic-data-flow";
import { sendAlertEmail } from "@/ai/flows/send-alert-email-flow";
import { predictAftershock } from "@/ai/flows/aftershock-prediction-flow";
import type { SeismicDataOutput } from "@/ai/flows/seismic-data-flow";
import type { AftershockPredictionOutput } from "@/ai/flows/aftershock-prediction-flow";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

const formSchema = z.object({
  location: z.string().min(2, "Location is required."),
});

type SeismographChartData = {
    time: number;
    amplitude: number;
}

const ANOMALY_THRESHOLD = 4.0;

export function AdvancedEarthquakeCard() {
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [result, setResult] = useState<SeismicDataOutput | null>(null);
  const [aftershockPrediction, setAftershockPrediction] = useState<AftershockPredictionOutput | null>(null);
  const [chartData, setChartData] = useState<SeismographChartData[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
    },
  });

  const { setValue, handleSubmit } = form;

  const handleGeoLocation = (isAuto: boolean = false) => {
    if (navigator.geolocation) {
      setGeoLoading(true);
      setGeoError(null);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const locationString = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setValue("location", locationString, { shouldValidate: true });
          setGeoLoading(false);
          if (isAuto) {
            // Automatically fetch data on initial load
            onSubmit({ location: locationString });
          }
        },
        (err) => {
          setGeoError(`Geolocation Error: ${err.message}. Please enter a location manually.`);
          setGeoLoading(false);
        }
      );
    } else {
      setGeoError("Geolocation is not supported by this browser.");
    }
  };

  useEffect(() => {
    handleGeoLocation(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const triggerEmailAlert = async (seismicData: SeismicDataOutput) => {
    if (!user?.email) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "Cannot send alert. User email not found.",
        });
        return;
    }
    
    toast({
        title: "Seismic Anomaly Detected!",
        description: `Magnitude ${seismicData.magnitude} event. Sending email alert to ${user.email}...`,
    });

    try {
        const response = await sendAlertEmail({
            to: user.email,
            subject: `🚨 ResQ AI Seismic Alert: Magnitude ${seismicData.magnitude} Earthquake Detected`,
            html: `
                <h1>Seismic Alert</h1>
                <p>This is an automated alert from the ResQ AI platform.</p>
                <p>A significant seismic event has been detected with the following details:</p>
                <ul>
                    <li><strong>Location:</strong> ${form.getValues("location")}</li>
                    <li><strong>Epicenter:</strong> ${seismicData.epicenter}</li>
                    <li><strong>Magnitude:</strong> <strong>${seismicData.magnitude}</strong></li>
                    <li><strong>P-Wave Velocity:</strong> ${seismicData.pWave} km/s</li>
                    <li><strong>S-Wave Velocity:</strong> ${seismicData.sWave} km/s</li>
                </ul>
                <p>Please take necessary safety precautions and monitor official channels for more information.</p>
            `
        });

        if (response.success) {
            toast({
                title: "Email Alert Sent",
                description: "The alert has been successfully sent.",
            });
        } else {
             toast({
                variant: "destructive",
                title: "Email Failed",
                description: response.message,
            });
        }

    } catch (error) {
        console.error("Failed to send email alert:", error);
         toast({
            variant: "destructive",
            title: "Email Error",
            description: "An unexpected error occurred while trying to send the email alert.",
        });
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    setChartData([]);
    setAftershockPrediction(null);

    try {
      // 1. Get initial seismic data
      const seismicData = await getSeismicData(values);
      setResult(seismicData);
      try {
        const parsedChartData = JSON.parse(seismicData.chartData);
        setChartData(parsedChartData);
      } catch (e) {
        console.error("Failed to parse chart data", e);
        toast({
            variant: "destructive",
            title: "AI Error",
            description: "The AI returned invalid seismograph data.",
        });
      }

      // 2. Check for anomaly and send email
      if (seismicData.magnitude >= ANOMALY_THRESHOLD) {
        await triggerEmailAlert(seismicData);
      }

      // 3. Get aftershock prediction
      const aftershockData = await predictAftershock({
        magnitude: seismicData.magnitude,
        location: values.location,
        pWave: seismicData.pWave,
        sWave: seismicData.sWave,
      });
      setAftershockPrediction(aftershockData);


    } catch (error) {
      console.error("Seismic data fetch failed:", error);
      toast({
        variant: "destructive",
        title: "Fetch Failed",
        description: "An error occurred while fetching seismic data.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Advanced Seismic Analysis</CardTitle>
        <CardDescription>
          Fetches seismographic data and predicts aftershock potential. An email alert is sent for magnitudes {ANOMALY_THRESHOLD} and above.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                   <FormControl>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Fetching location..." {...field} className="pl-10 pr-10" />
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon" 
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                            onClick={() => handleGeoLocation(false)}
                            disabled={geoLoading}
                          >
                            {geoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
                          </Button>
                        </div>
                    </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {geoError && <p className="text-sm text-destructive">{geoError}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Seismic Data...
                </>
              ) : (
                "Get Live Analysis"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
      {result && (
        <CardFooter className="flex-col items-start gap-4">
          <Alert variant={result.magnitude >= ANOMALY_THRESHOLD ? "destructive" : "default"}>
            <AlertTitle className="font-headline">Seismic Event Details</AlertTitle>
            <AlertDescription>
                Epicenter at <strong>{result.epicenter}</strong> with magnitude <strong>{result.magnitude}</strong>. 
                P-Wave velocity: {result.pWave} km/s, S-Wave velocity: {result.sWave} km/s.
            </AlertDescription>
          </Alert>
          
          {aftershockPrediction && (
             <Alert variant={aftershockPrediction.aftershockRisk === "High" || aftershockPrediction.aftershockRisk === "Very High" ? "destructive" : "default"}>
                <ShieldQuestion className="h-4 w-4"/>
                <AlertTitle className="font-headline">Aftershock Prediction</AlertTitle>
                <AlertDescription>
                   <p className="mb-2">
                    AI analysis indicates a <strong>{aftershockPrediction.aftershockRisk}</strong> risk of significant aftershocks within the <strong>{aftershockPrediction.riskWindow}</strong>.
                   </p>
                   <h4 className="font-semibold mt-3 mb-1">Recommendations:</h4>
                   <ul className="list-disc list-inside text-xs space-y-1">
                       {aftershockPrediction.safetyRecommendations.map((rec, i) => (
                           <li key={i}>{rec}</li>
                       ))}
                   </ul>
                </AlertDescription>
            </Alert>
          )}

          {chartData.length > 0 && (
            <div className="w-full h-80 mt-4">
              <h3 className="font-headline text-lg mb-2">Live Seismograph Reading</h3>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" label={{ value: 'Time (s)', position: 'insideBottom', offset: -5 }} />
                  <YAxis label={{ value: 'Amplitude', angle: -90, position: 'insideLeft' }} domain={[-1, 1]}/>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      borderColor: "hsl(var(--border))",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="amplitude"
                    stroke={result.magnitude >= ANOMALY_THRESHOLD ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
                    dot={false}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
