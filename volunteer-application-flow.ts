'use server';

/**
 * @fileOverview A flow for managing volunteer applications.
 *
 * - submitVolunteerApplication: Handles new volunteer submissions.
 * - getVolunteers: Retrieves a list of all volunteer applications.
 * - updateVolunteerStatus: Updates a volunteer's status and sends an email.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { sendAlertEmail } from './send-alert-email-flow';
import { VolunteerApplication, VolunteerStatus } from '@/lib/types';


// MOCK DATABASE
// In a real application, you would use a proper database like Firestore.
let mockVolunteers: VolunteerApplication[] = [
  { id: '1', name: 'Arun Kumar', contact: 'arun.dev@example.com', skills: 'First Aid Certified, Driving (HGV)', availability: 'weekends', status: 'Pending' },
  { id: '2', name: 'Priya Sharma', contact: 'priya.sharma.med@example.com', skills: 'Medical Doctor, Fluent in Tamil & English', availability: 'flexible', status: 'Approved' },
  { id: '3', name: 'Ravi Singh', contact: 'ravi.logistics@example.com', skills: 'Logistics, Warehouse Management, Forklift Operator', availability: 'weekdays', status: 'Pending' },
  { id: '4', name: 'Anjali Verma', contact: 'anjali.v@example.com', skills: 'Basic Medical Training, Translation (Hindi/English)', availability: 'weekends', status: 'Rejected' },
  { id: '5', name: 'Sanjay Gupta', contact: 'sanjay.engineer@example.com', skills: 'Structural Engineer, Damage Assessment', availability: 'flexible', status: 'Approved'},
  { id: '6', name: 'Meena Iyer', contact: 'meena.iyer@example.com', skills: 'Psychological First Aid, Counseling', availability: 'weekends', status: 'Pending' }
];


// Flow to submit a new application
const SubmitVolunteerSchema = z.object({
    name: z.string(),
    contact: z.string().email(),
    skills: z.string(),
    availability: z.enum(['weekdays', 'weekends', 'flexible']),
});
export type SubmitVolunteerInput = z.infer<typeof SubmitVolunteerSchema>;

export async function submitVolunteerApplication(input: SubmitVolunteerInput): Promise<{ success: boolean, message: string }> {
  return submitVolunteerApplicationFlow(input);
}

const submitVolunteerApplicationFlow = ai.defineFlow(
  {
    name: 'submitVolunteerApplicationFlow',
    inputSchema: SubmitVolunteerSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async (input) => {
    try {
        const newId = (mockVolunteers.length + 1).toString();
        mockVolunteers.push({
            id: newId,
            ...input,
            status: 'Pending'
        });
        console.log("New volunteer application submitted:", input);
        return { success: true, message: "Application submitted successfully." };
    } catch (e: any) {
        console.error("Error submitting application:", e);
        return { success: false, message: e.message || 'An unknown error occurred.' };
    }
  }
);


// Flow to get all volunteers (for admin)
export async function getVolunteers(): Promise<VolunteerApplication[]> {
    return getVolunteersFlow();
}

const getVolunteersFlow = ai.defineFlow(
    {
      name: 'getVolunteersFlow',
      outputSchema: z.array(z.any()), // No easy way to type this with Zod from lib/types
    },
    async () => {
      // Simulate a database fetch delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockVolunteers;
    }
);


// Flow to update a volunteer's status and send an email
const UpdateVolunteerStatusSchema = z.object({
    volunteerId: z.string(),
    status: z.enum(['Approved', 'Rejected']),
    adminEmail: z.string().email().describe("The admin's email for notification purposes."),
});
export type UpdateVolunteerStatusInput = z.infer<typeof UpdateVolunteerStatusSchema>;

export async function updateVolunteerStatus(input: UpdateVolunteerStatusInput): Promise<{ success: boolean, message: string }> {
  return updateVolunteerStatusFlow(input);
}

const updateVolunteerStatusFlow = ai.defineFlow(
  {
    name: 'updateVolunteerStatusFlow',
    inputSchema: UpdateVolunteerStatusSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ volunteerId, status, adminEmail }) => {
    const volunteer = mockVolunteers.find(v => v.id === volunteerId);
    if (!volunteer) {
        return { success: false, message: "Volunteer not found." };
    }

    // Update status in mock DB
    volunteer.status = status;

    // Define email content
    const subject = `Your ResQ AI Volunteer Application Status: ${status}`;
    const html = status === 'Approved' ? `
        <h1>Congratulations, ${volunteer.name}!</h1>
        <p>Your application to volunteer with ResQ AI has been <strong>approved</strong>.</p>
        <p>We are thrilled to have you on board. We will contact you shortly with the next steps and information about upcoming orientation sessions.</p>
        <p>Thank you for your commitment to helping our communities.</p>
        <p>Sincerely,<br/>The ResQ AI Coordination Team</p>
    ` : `
        <h1>ResQ AI Volunteer Application Update</h1>
        <p>Dear ${volunteer.name},</p>
        <p>Thank you for your interest in volunteering with ResQ AI. After careful consideration, we regret to inform you that we are unable to accept your application at this time.</p>
        <p>We received a large number of applications and have limited positions available. We encourage you to apply again in the future.</p>
        <p>We appreciate your willingness to help.</p>
        <p>Sincerely,<br/>The ResQ AI Coordination Team</p>
    `;

    try {
        // Send email to volunteer
        await sendAlertEmail({
            to: volunteer.contact,
            subject,
            html,
        });
        
        // Optional: Send a confirmation to the admin
        await sendAlertEmail({
            to: adminEmail,
            subject: `Confirmation: Volunteer ${volunteer.name} has been ${status}`,
            html: `<p>You have successfully updated the status of volunteer <strong>${volunteer.name}</strong> to <strong>${status}</strong>. They have been notified via email.</p>`
        })

        return { success: true, message: `Volunteer status updated to ${status} and email sent.` };
    } catch (e: any) {
        console.error("Error sending email:", e);
        // Revert status change on email failure
        volunteer.status = 'Pending';
        return { success: false, message: 'Failed to send notification email. Status update has been reverted.' };
    }
  }
);
