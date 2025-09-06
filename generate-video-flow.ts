'use server';

/**
 * @fileOverview An AI agent for generating video reports from text prompts.
 *
 * - generateVideoReport - A function that creates a video using a generative AI model.
 * - GenerateVideoInput - The input type for the function.
 * - GenerateVideoOutput - The return type of the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';


const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe("A descriptive text prompt for the video to be generated."),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
    videoDataUri: z.string().describe("A data URI of the generated video file in MP4 format."),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;


export async function generateVideoReport(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}


async function toBase64(url: string, apiKey: string): Promise<string> {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(`${url}&key=${apiKey}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch video: ${response.statusText}`);
    }
    const buffer = await response.buffer();
    return buffer.toString('base64');
}


const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async ({ prompt }) => {
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not set.");
    }

    let { operation } = await ai.generate({
        model: googleAI.model('veo-3.0-generate-preview'),
        prompt,
    });

    if (!operation) {
        throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes.
    while (!operation.done) {
        // Wait for 5 seconds before checking again.
        await new Promise((resolve) => setTimeout(resolve, 5000));
        operation = await ai.checkOperation(operation);
    }

    if (operation.error) {
        console.error("Video generation failed:", operation.error);
        throw new Error('failed to generate video: ' + operation.error.message);
    }

    const videoPart = operation.output?.message?.content.find((p) => !!p.media);
    if (!videoPart || !videoPart.media?.url) {
        throw new Error('Failed to find the generated video in the operation result');
    }

    // Fetch the video and convert to Base64 data URI
    const videoBase64 = await toBase64(videoPart.media.url, apiKey);
    const videoDataUri = `data:${videoPart.media.contentType || 'video/mp4'};base64,${videoBase64}`;

    return {
        videoDataUri,
    };
  }
);
