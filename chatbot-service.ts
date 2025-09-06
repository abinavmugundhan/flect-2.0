'use server';

/**
 * ResQ AI chatbot service (separate module)
 *
 * - Export: getChatbotResponse(input)
 * - Validates input & output with zod
 * - Sanitizes history & query
 * - Normalizes language codes (en-US -> en)
 * - Provides safe fallback/refusal templates in en/hi/ta
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { AlertSeverity } from '@/lib/types';

// ---------- Schemas ----------
const ChatbotInputSchema = z.object({
  query: z.string().describe("The user's query to the chatbot."),
  language: z.string().describe('Language code (e.g., "en", "en-US", "hi", "ta").'),
  conversationHistory: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        text: z.string(),
      })
    )
    .describe('Conversation history'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  text: z.string().describe("Chatbot's textual response."),
  severity: z.enum(['Low', 'Medium', 'High', 'None']).describe('Predicted severity or "None"'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

// ---------- Helpers ----------
const REFUSAL_TEMPLATES: Record<string, string> = {
  en: "I can only answer questions about disaster safety and the FLECT platform. How can I help you with that?",
  hi: "मैं केवल आपदा सुरक्षा और FLECT प्लेटफ़ॉर्म से संबंधित प्रश्नों का उत्तर दे सकता/सकती हूँ। मैं आपकी किस तरह मदद कर सकता/सकती हूँ?",
  ta: "நான் பேரிடர் பாதுகாப்பு மற்றும் FLECT தளம் தொடர்புடைய கேள்விகளையே பதில் அளிக்க முடியும். நான் எப்படி உதவலாம்?",
};

function normalizeLanguageCode(lang: string) {
  if (!lang) return 'en';
  const lower = lang.toLowerCase();
  if (lower.startsWith('en')) return 'en';
  if (lower.startsWith('hi')) return 'hi';
  if (lower.startsWith('ta')) return 'ta';
  return lower.slice(0, 2);
}

function sanitizeText(s: string, maxLen = 2000) {
  if (!s) return '';
  const trimmed = s.slice(0, maxLen);
  return trimmed.replace(/{{/g, '{ {').replace(/}}/g, '} }').trim();
}

// ---------- Prompt ----------
const ChatbotPrompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: { schema: ChatbotInputSchema },
  output: { schema: ChatbotOutputSchema },
  prompt: `You are ResQ AI, an expert assistant for the FLECT disaster management platform. Tone: helpful, calm, reassuring.

**IMPORTANT:** Only answer questions about disaster safety, preparedness, and FLECT features. If the query is outside scope, politely refuse.

Conversation:
{{#each conversationHistory}}
  {{role}}: {{text}}
{{/each}}
user: {{{query}}}

Tasks:
1) Check Scope: If out of scope, return a polite refusal (brief).
2) Severity: If describing danger, set severity to 'Low' | 'Medium' | 'High', else 'None'.
3) Assistance:
   - High: Advise contacting emergency services immediately and provide critical tips.
   - Medium/Low: Provide safety steps and encourage community reporting.
   - Platform questions: Provide concise guidance.
   - Protocols: Provide key steps (e.g., earthquake steps).
4) Language: Respond entirely in the language specified by the 'language' input (en/hi/ta).

Respond ONLY with a JSON object matching this schema:
{
  "text": "<string>",
  "severity": "Low" | "Medium" | "High" | "None"
}
`,
});

// ---------- Flow (safe) ----------
const chatbotFlow = ai.defineFlow(
  {
    name: 'chatbotFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async (rawInput: ChatbotInput) => {
    // Validate & sanitize input at start
    const parsed = ChatbotInputSchema.parse(rawInput);

    const language = normalizeLanguageCode(parsed.language);
    const safeQuery = sanitizeText(parsed.query, 1200);

    const safeHistory = (parsed.conversationHistory || [])
      .slice(-12)
      .map((m) => ({
        role: m.role,
        text: sanitizeText(m.text, 1200),
      }));

    const promptInput = {
      query: safeQuery,
      language,
      conversationHistory: safeHistory,
    };

    try {
      const { output } = await ChatbotPrompt(promptInput);

      if (!output) {
        throw new Error('AI returned no output.');
      }

      // runtime validation
      const validated = ChatbotOutputSchema.parse(output);
      return validated;
    } catch (err) {
      console.error('[chatbotFlow] error:', err);

      // Build fallback message in requested language (use simple translation if available)
      const fallbackRefusal = REFUSAL_TEMPLATES[language] ?? REFUSAL_TEMPLATES['en'];
      const fallbackText = `${fallbackRefusal} (Temporary error: the assistant is unavailable right now.)`;

      return {
        text: fallbackText,
        severity: 'None',
      } as ChatbotOutput;
    }
  }
);

// ---------- Exported function ----------
export async function getChatbotResponse(input: ChatbotInput): Promise<ChatbotOutput> {
  // Validate at boundary for clear errors from frontend
  const parsed = ChatbotInputSchema.parse(input);
  const normalized = { ...parsed, language: normalizeLanguageCode(parsed.language) };

  const response = await chatbotFlow(normalized);

  // final defensive validation
  return ChatbotOutputSchema.parse(response);
}
