'use server';

/**
 * @fileOverview Analyzes user messages to understand their emotional state.
 *
 * - analyzeUserMessages - A function that analyzes the user's messages.
 * - AnalyzeUserMessagesInput - The input type for the analyzeUserMessages function.
 * - AnalyzeUserMessagesOutput - The return type for the analyzeUserMessages function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserMessagesInputSchema = z.object({
  messages: z
    .string()
    .describe('The user messages to analyze.'),
  breakupContext: z.string().optional().describe('Context of the breakup, such as amicable, sad, etc.'),
  exPartnerName: z.string().optional().describe('The name of the ex-partner.'),
});
export type AnalyzeUserMessagesInput = z.infer<typeof AnalyzeUserMessagesInputSchema>;

const AnalyzeUserMessagesOutputSchema = z.object({
  emotionalState: z.string().describe('The emotional state of the user based on the messages.'),
  potentialManipulationWarning: z.string().optional().describe('Warnings for potential manipulation or gaslighting, if detected.'),
});
export type AnalyzeUserMessagesOutput = z.infer<typeof AnalyzeUserMessagesOutputSchema>;

export async function analyzeUserMessages(input: AnalyzeUserMessagesInput): Promise<AnalyzeUserMessagesOutput> {
  return analyzeUserMessagesFlow(input);
}

const analyzeUserMessagesPrompt = ai.definePrompt({
  name: 'analyzeUserMessagesPrompt',
  input: {schema: AnalyzeUserMessagesInputSchema},
  output: {schema: AnalyzeUserMessagesOutputSchema},
  prompt: `You are an AI assistant designed to analyze user messages and understand their emotional state.

Analyze the following messages to determine the user's emotional state. Consider the context of the breakup if provided, and the name of the ex-partner, if provided.

Messages: {{{messages}}}

{% if breakupContext %}Breakup Context: {{{breakupContext}}}{% endif %}
{% if exPartnerName %}Ex-partner's Name: {{{exPartnerName}}}{% endif %}

Based on the messages, determine the user's emotional state and provide insights into their feelings.
Also, analyze the messages for any signs of potential manipulation or gaslighting. If you detect any, provide a warning.

Respond in a format that is easily parsable by a machine.
`,
});

const analyzeUserMessagesFlow = ai.defineFlow(
  {
    name: 'analyzeUserMessagesFlow',
    inputSchema: AnalyzeUserMessagesInputSchema,
    outputSchema: AnalyzeUserMessagesOutputSchema,
  },
  async input => {
    const {output} = await analyzeUserMessagesPrompt(input);
    return output!;
  }
);
