'use server';

/**
 * @fileOverview An AI agent for predicting earthquake aftershocks.
 *
 * - predictAftershock - A function that analyzes seismic data to predict aftershock risk.
 * - AftershockPredictionInput - The input type for the predictAftershock function.
 * - AftershockPredictionOutput - The return type for the predictAftershock function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AftershockPredictionInputSchema = z.object({
  magnitude: z.number().describe('The magnitude of the main earthquake.'),
  location: z.string().describe('The location of the main earthquake.'),
  pWave: z.number().describe('The P-wave velocity of the main earthquake in km/s.'),
  sWave: z.number().describe('The S-wave velocity of the main earthquake in km/s.'),
});
export type AftershockPredictionInput = z.infer<typeof AftershockPredictionInputSchema>;

const AftershockPredictionOutputSchema = z.object({
  aftershockRisk: z.enum(['Low', 'Medium', 'High', 'Very High']).describe('The assessed risk level for significant aftershocks.'),
  riskWindow: z.string().describe('The time window during which the aftershock risk is highest (e.g., "next 6-12 hours").'),
  safetyRecommendations: z.array(z.string()).describe('A list of specific, actionable safety recommendations for the predicted risk level.'),
});
export type AftershockPredictionOutput = z.infer<typeof AftershockPredictionOutputSchema>;


export async function predictAftershock(
  input: AftershockPredictionInput
): Promise<AftershockPredictionOutput> {
  return aftershockPredictionFlow(input);
}


const prompt = ai.definePrompt({
  name: 'aftershockPredictionPrompt',
  input: { schema: AftershockPredictionInputSchema },
  output: { schema: AftershockPredictionOutputSchema },
  prompt: `You are an expert seismologist AI specializing in aftershock prediction and public safety.

Based on the data from a primary earthquake event, your task is to assess the potential for aftershocks and provide clear, actionable advice.

**Main Shock Data:**
-   Magnitude: {{{magnitude}}}
-   Location: {{{location}}}
-   P-Wave Velocity: {{{pWave}}} km/s
-   S-Wave Velocity: {{{sWave}}} km/s

**Your Analysis Task:**
1.  **Assess Aftershock Risk:** Based on the magnitude of the main shock, determine the risk of subsequent, significant aftershocks. Use the following scale:
    -   Magnitude < 4.5: 'Low'
    -   Magnitude 4.5 - 5.9: 'Medium'
    -   Magnitude 6.0 - 6.9: 'High'
    -   Magnitude >= 7.0: 'Very High'
2.  **Define Risk Window:** Estimate the most likely time frame for these aftershocks to occur (e.g., "next 6-12 hours", "next 24 hours").
3.  **Generate Safety Recommendations:** Provide a list of 3-4 critical, actionable safety recommendations tailored to the assessed risk level. For higher risks, recommendations should be more urgent and direct.

Return ONLY the JSON object conforming to the output schema.
`,
});


const aftershockPredictionFlow = ai.defineFlow(
  {
    name: 'aftershockPredictionFlow',
    inputSchema: AftershockPredictionInputSchema,
    outputSchema: AftershockPredictionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
