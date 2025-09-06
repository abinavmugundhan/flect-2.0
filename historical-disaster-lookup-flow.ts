'use server';

/**
 * @fileOverview An AI agent for looking up historical disaster data.
 *
 * - getHistoricalDisasterInfo - A function that returns detailed information about a past disaster.
 * - HistoricalDisasterInput - The input type for the getHistoricalDisasterInfo function.
 * - HistoricalDisasterOutput - The return type for the getHistoricalDisasterInfo function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const HistoricalDisasterInputSchema = z.object({
  query: z.string().describe('The name of the historical disaster event to look up (e.g., "2004 Indian Ocean Tsunami").'),
});
export type HistoricalDisasterInput = z.infer<typeof HistoricalDisasterInputSchema>;

const HistoricalDisasterOutputSchema = z.object({
  summary: z.string().describe('A detailed summary of the event, including date, location, and cause.'),
  impact: z.string().describe('A description of the impact, including casualties, economic damage, and affected areas.'),
  lessonsLearned: z.string().describe('An analysis of the lessons learned from the event in terms of disaster management and response.'),
});
export type HistoricalDisasterOutput = z.infer<typeof HistoricalDisasterOutputSchema>;

export async function getHistoricalDisasterInfo(
  input: HistoricalDisasterInput
): Promise<HistoricalDisasterOutput> {
  return historicalDisasterLookupFlow(input);
}

const prompt = ai.definePrompt({
  name: 'historicalDisasterPrompt',
  input: { schema: HistoricalDisasterInputSchema },
  output: { schema: HistoricalDisasterOutputSchema },
  prompt: `You are a world-class disaster historian and analyst. Your task is to provide a comprehensive overview of a major historical disaster based on the user's query.

Query: {{{query}}}

Please provide a detailed summary of the event, its wide-ranging impact, and the critical lessons learned from it. Ensure the information is accurate and well-structured according to the output schema.
`,
});

const historicalDisasterLookupFlow = ai.defineFlow(
  {
    name: 'historicalDisasterLookupFlow',
    inputSchema: HistoricalDisasterInputSchema,
    outputSchema: HistoricalDisasterOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
