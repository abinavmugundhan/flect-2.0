
'use server';
/**
 * @fileOverview A flow for sending email alerts.
 *
 * - sendAlertEmail - A function that sends an email using Resend.
 * - SendAlertEmailInput - The input type for the sendAlertEmail function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const SendAlertEmailInputSchema = z.object({
  to: z.string().email().describe('The recipient\'s email address.'),
  subject: z.string().describe('The subject of the email.'),
  html: z.string().describe('The HTML content of the email.'),
});
export type SendAlertEmailInput = z.infer<typeof SendAlertEmailInputSchema>;

export async function sendAlertEmail(
  input: SendAlertEmailInput
): Promise<{ success: boolean; message: string }> {
  return sendAlertEmailFlow(input);
}

const sendAlertEmailFlow = ai.defineFlow(
  {
    name: 'sendAlertEmailFlow',
    inputSchema: SendAlertEmailInputSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ to, subject, html }) => {
    try {
      const { data, error } = await resend.emails.send({
        from: 'onboarding@resend.dev', // Required for sandbox
        to: [to],
        subject: subject,
        html: html,
      });

      if (error) {
        console.error('Resend API Error:', error);
        return { success: false, message: error.message };
      }

      console.log('Email sent successfully:', data);
      return { success: true, message: 'Email sent successfully.' };
    } catch (e: any) {
      console.error('Flow Error:', e);
      return { success: false, message: e.message || 'An unknown error occurred.' };
    }
  }
);
