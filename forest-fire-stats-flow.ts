
'use server';

/**
 * @fileOverview An AI agent for generating real-time forest fire statistics based on geolocation.
 *
 * - getForestFireStats - A function that returns dynamic, realistic stats for a forest fire event.
 * - ForestFireStatsInput - The input type for the function.
 * - ForestFireStatsOutput - The return type of the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getActiveFiresByLocation } from '@/services/firms';

const ForestFireStatsInputSchema = z.object({
  latitude: z.number().describe("The latitude of the user's location."),
  longitude: z.number().describe("The longitude of the user's location."),
});
export type ForestFireStatsInput = z.infer<typeof ForestFireStatsInputSchema>;


const ForestFireStatsOutputSchema = z.object({
  region: z.string().describe("The determined region in Tamil Nadu based on the coordinates, e.g., 'The Nilgiris'."),
  activeFires: z.number().int().min(0).describe("The number of active fires in the region, fetched from a live data source."),
  affectedArea: z.number().int().min(0).describe("A plausible estimate of the total affected area in square kilometers, logically derived from the number of active fires."),
  windSpeed: z.number().int().min(0).max(50).describe("A realistic average wind speed in km/h for the determined region."),
  temperature: z.number().int().min(20).max(45).describe("A realistic average temperature in Celsius for the determined region."),
  notifications: z.array(z.string()).describe("A list of 2-3 recent, realistic notifications or alerts for the region, directly corresponding to the provided fire data. If fires are 0, state that the area is clear.")
});
export type ForestFireStatsOutput = z.infer<typeof ForestFireStatsOutputSchema>;

export async function getForestFireStats(input: ForestFireStatsInput): Promise<ForestFireStatsOutput> {
  return forestFireStatsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'forestFireStatsPrompt',
  input: { schema: z.object({
    latitude: z.number(),
    longitude: z.number(),
    activeFires: z.number(),
  }) },
  output: { schema: ForestFireStatsOutputSchema },
  prompt: `You are an AI data analyst for a disaster management platform. Your task is to process live fire data and generate a supplementary report for a location in Tamil Nadu, India. Do NOT act as a simulator; your output must be logically derived from the real data provided.

**Live Data Provided:**
-   User Latitude: {{{latitude}}}
-   User Longitude: {{{longitude}}}
-   Active Fire Hotspots (from NASA FIRMS): {{{activeFires}}}

**Your Instructions:**
1.  **Determine Region:** First, identify the most plausible forest region in Tamil Nadu (e.g., The Nilgiris, Coimbatore, Theni/Megamalai) based on the provided coordinates. Return this as the 'region' field.
2.  **Use Live Fire Count:** The 'activeFires' count is from a live NASA data source. Use this exact number in your output.
3.  **Derive Supporting Data (Do NOT simulate):**
    -   **Affected Area:** Based on the 'activeFires' number, calculate a logical 'affectedArea' in square kilometers. For example, 0 fires must be 0 sq km. 1-5 fires might be a small area like 10-50 sq km. 50+ fires would be a much larger area like over 1000 sq km. The value must be directly proportional to the number of fires.
    -   **Weather:** Generate realistic 'windSpeed' and 'temperature' appropriate for the determined region.
    -   **Alerts:** Based on the 'activeFires' number, create 2-3 concise, realistic notification 'updates'. If activeFires is 0, the alerts must state that the situation is normal and the area is clear. If there are many fires, the alerts should be more serious.
4.  **Complete Output:** Ensure all fields in the JSON schema are populated with data logically derived from the inputs.

Return ONLY the JSON object conforming to the output schema.
`,
});

const forestFireStatsFlow = ai.defineFlow(
  {
    name: 'forestFireStatsFlow',
    inputSchema: ForestFireStatsInputSchema,
    outputSchema: ForestFireStatsOutputSchema,
  },
  async ({ latitude, longitude }) => {
    // Step 1: Get REAL active fire count from NASA FIRMS API
    const activeFires = await getActiveFiresByLocation({ latitude, longitude });

    // Step 2: Pass the real fire count to the AI to generate supplemental data
    const { output } = await prompt({
        latitude,
        longitude,
        activeFires,
    });
    
    // Step 3: Ensure the final output contains the real fire count, not a hallucinated one.
    if (output) {
      output.activeFires = activeFires;
      // If there are no fires, the affected area must be zero.
      if (activeFires === 0) {
        output.affectedArea = 0;
      }
      return output;
    }
    
    throw new Error("Failed to generate forest fire statistics from the AI model.");
  }
);
