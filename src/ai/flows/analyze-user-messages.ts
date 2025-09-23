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
});
export type AnalyzeUserMessagesInput = z.infer<typeof AnalyzeUserMessagesInputSchema>;

const AnalyzeUserMessagesOutputSchema = z.object({
  emotionalState: z.string().describe('The emotional state of the user based on the messages.'),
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

Analyze the following messages to determine the user's emotional state. 

Messages: {{{messages}}}

Based on the messages, determine the user's emotional state (e.g., sad, angry, hopeful, confused). Respond with just one or two words.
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
