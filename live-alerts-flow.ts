
'use server';

/**
 * @fileOverview An AI agent for generating live disaster alerts.
 *
 * - getLiveAlerts - A function that returns a list of recent disaster alerts.
 * - LiveAlertsOutput - The return type for the getLiveAlerts function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { AlertSeverity, DisasterType } from '@/lib/types';

const LiveAlertsOutputSchema = z.array(z.object({
    id: z.string().describe("A unique ID for the alert."),
    disasterType: z.enum(["Flood", "Landslide", "Earthquake", "Cyclone", "Tsunami", "Forest Fire", "Chemical Spill"]).describe("The type of disaster."),
    severity: z.enum(["Low", "Medium", "High"]).describe("The severity of the alert."),
    message: z.string().describe("The alert message."),
    timestamp: z.string().datetime().describe("The ISO 8601 timestamp of when the alert was issued."),
    location: z.string().describe("The location of the alert."),
}));
export type LiveAlertsOutput = z.infer<typeof LiveAlertsOutputSchema>;


export async function getLiveAlerts(): Promise<LiveAlertsOutput> {
  return liveAlertsFlow();
}

const mockAlerts: LiveAlertsOutput = [
    // This is now empty to reflect a "normal" state.
];

const liveAlertsFlow = ai.defineFlow(
  {
    name: 'liveAlertsFlow',
    outputSchema: LiveAlertsOutputSchema,
  },
  async () => {
    // Return empty array to reflect a normal state with no active alerts.
    return [];
  }
);
