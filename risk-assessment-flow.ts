
'use server';

/**
 * @fileOverview An AI agent for assessing disaster risk.
 *
 * - getRiskAssessment - A function that returns risk scores for various disasters.
 * - RiskAssessmentInput - The input type for the getRiskAssessment function.
 * - RiskAssessmentOutput - The return type for the getRiskAssessment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const RiskAssessmentInputSchema = z.object({
  location: z.string().describe('The location (can be coordinates or a city name) for which to assess disaster risk.'),
  reportType: z.enum(['today', 'historical']).describe("The type of risk report to generate (today's or historical)."),
});
export type RiskAssessmentInput = z.infer<typeof RiskAssessmentInputSchema>;

const RiskAssessmentOutputSchema = z.object({
  Flood: z.number().min(0).max(100).describe('The risk score for Flood (0-100).'),
  Landslide: z.number().min(0).max(100).describe('The risk score for Landslide (0-100).'),
  Earthquake: z.number().min(0).max(100).describe('The risk score for Earthquake (0-100).'),
  Cyclone: z.number().min(0).max(100).describe('The risk score for Cyclone (0-100).'),
  Tsunami: z.number().min(0).max(100).describe('The risk score for Tsunami (0-100).'),
  'Forest Fire': z.number().min(0).max(100).describe('The risk score for Forest Fire (0-100).'),
  'Chemical Spill': z.number().min(0).max(100).describe('The risk score for Chemical Spill (0-100).'),
  isMockData: z.boolean().optional().describe('Indicates if the returned data is a mock fallback.'),
});
export type RiskAssessmentOutput = z.infer<typeof RiskAssessmentOutputSchema>;

export async function getRiskAssessment(
  input: RiskAssessmentInput
): Promise<RiskAssessmentOutput> {
  return riskAssessmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'riskAssessmentPrompt',
  input: { schema: RiskAssessmentInputSchema },
  output: { schema: RiskAssessmentOutputSchema },
  prompt: `You are a disaster risk assessment specialist. Your task is to generate realistic risk scores (from 0 to 100) for various disasters based on the provided location and report type.

Location: {{{location}}}
Report Type: {{{reportType}}}

**Instructions:**
-   **If reportType is 'today'**: Generate a set of scores representing the **current, immediate risk**. Use your knowledge of current global weather patterns and events to make this plausible. For example, if there's a known weather system, reflect that in the scores. Most scores should be low unless there is a specific, known, immediate threat.
-   **If reportType is 'historical'**: Generate a set of scores based on the location's **known historical vulnerability and data**. For example, a coastal city like 'Chennai' would have a higher historical Tsunami and Cyclone risk. A place in a seismically active zone like 'San Francisco' would have a higher historical earthquake risk. Use general knowledge to produce a plausible set of scores reflecting past events and geographical factors.

Return only the JSON object with the scores.`,
});

// Mock data to be used as a fallback if the API call fails
const getMockRiskScores = (location: string): RiskAssessmentOutput => {
    console.log(`Returning mock risk data for ${location}`);
    const isCoastal = /chennai|cuddalore|nagapattinam/i.test(location);
    const isHilly = /nilgiris|ooty|kodaikanal/i.test(location);

    return {
        "Flood": isCoastal ? 65 : 40,
        "Landslide": isHilly ? 55 : 10,
        "Earthquake": 25,
        "Cyclone": isCoastal ? 75 : 20,
        "Tsunami": isCoastal ? 70 : 5,
        "Forest Fire": isHilly ? 60 : 15,
        "Chemical Spill": 30,
        "isMockData": true,
    };
};


const riskAssessmentFlow = ai.defineFlow(
  {
    name: 'riskAssessmentFlow',
    inputSchema: RiskAssessmentInputSchema,
    outputSchema: RiskAssessmentOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await prompt(input);
        if (!output) {
          throw new Error("AI returned no output.");
        }
        return { ...output, isMockData: false };
    } catch (error) {
        console.error("Risk assessment AI call failed, returning mock data. Error:", error);
        return getMockRiskScores(input.location);
    }
  }
);
