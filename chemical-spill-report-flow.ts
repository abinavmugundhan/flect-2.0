'use server';

/**
 * @fileOverview An AI agent for generating a real-time chemical spill report.
 *
 * - getChemicalSpillReport - A function that returns a dynamic, realistic report for a chemical spill.
 * - ChemicalSpillReportOutput - The return type of the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChemicalSpillReportOutputSchema = z.object({
    spillId: z.string().describe("A unique identifier for the spill, e.g., 'SP-XXXX'."),
    location: z.string().describe("A specific, plausible location for the spill, e.g., 'Industrial Plant A, Zone 7, Manali, Chennai'."),
    severity: z.enum(['Low', 'Medium', 'High', 'Critical']).describe("The assessed severity of the spill."),
    detectionMethod: z.string().describe("The method of detection, e.g., 'Satellite Imagery', 'On-site Sensor', 'Community Report'."),
    estimatedSpread: z.string().describe("The estimated spread of the spill, e.g., '2.5 km radius'."),
    detectedTime: z.string().datetime().describe("The ISO 8601 timestamp of when the spill was detected, should be very recent."),
    status: z.enum(['Uncontained', 'Containing', 'Contained']).describe("The current containment status."),
    updates: z.array(z.string()).describe("A list of 2-3 recent, realistic updates on the containment effort.")
});

export type ChemicalSpillReportOutput = z.infer<typeof ChemicalSpillReportOutputSchema>;

export async function getChemicalSpillReport(): Promise<ChemicalSpillReportOutput> {
  return chemicalSpillReportFlow();
}

const prompt = ai.definePrompt({
  name: 'chemicalSpillReportPrompt',
  output: { schema: ChemicalSpillReportOutputSchema },
  prompt: `You are an AI data simulator for a disaster management platform. Your task is to generate a single, realistic, and dynamic report for a chemical spill incident in an industrial area of Tamil Nadu, India (e.g., Manali, Cuddalore, Thoothukudi).

**Instructions:**
-   Generate a plausible but fictional incident.
-   The timestamp should be very recent (within the last hour).
-   The updates should reflect an ongoing emergency response.
-   Ensure all fields in the JSON schema are populated with believable data.

Return ONLY the JSON object conforming to the output schema.
`,
});

const chemicalSpillReportFlow = ai.defineFlow(
  {
    name: 'chemicalSpillReportFlow',
    outputSchema: ChemicalSpillReportOutputSchema,
  },
  async () => {
    const { output } = await prompt();
    return output!;
  }
);
