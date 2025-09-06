
'use server';

/**
 * @fileOverview An AI agent for generating recent platform activity.
 *
 * - getRecentActivity - A function that returns a list of recent activities.
 * - RecentActivityOutput - The return type for the getRecentActivity function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const RecentActivityOutputSchema = z.array(
    z.string().describe("A short string describing a recent activity, formatted with HTML for bolding key parts.")
);
export type RecentActivityOutput = z.infer<typeof RecentActivityOutputSchema>;


export async function getRecentActivity(): Promise<RecentActivityOutput> {
  return recentActivityFlow();
}

const recentActivityFlow = ai.defineFlow(
  {
    name: 'recentActivityFlow',
    outputSchema: RecentActivityOutputSchema,
  },
  async () => {
    // Return mock data that reflects a "normal" state.
    return [
        "<strong>System Check:</strong> All monitoring systems are operational.",
        "<strong>New Volunteer:</strong> Ramesh Kumar has been approved for the logistics team.",
        "<strong>Inventory Update:</strong> Warehouse stock levels have been updated."
    ];
  }
);
