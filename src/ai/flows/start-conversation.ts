'use server';

/**
 * @fileOverview A flow to generate a conversation starter based on a given persona and situation.
 *
 * - startConversation - A function that returns a context-aware opening message.
 */

import {ai} from '@/ai/genkit';
import {
  personalityPrompts,
  modePrompts,
} from '@/ai/flows/generate-empathetic-responses';
import type { StartConversationInput, StartConversationOutput } from '@/lib/types';
import { StartConversationInputSchema, StartConversationOutputSchema } from '@/lib/types';


export async function startConversation(
  input: StartConversationInput
): Promise<StartConversationOutput> {
  return startConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'startConversationPrompt',
  input: {schema: StartConversationInputSchema},
  output: {schema: StartConversationOutputSchema},
  prompt: `
{{#if aiPersonality}}
{{{lookup @root.personalityPrompts aiPersonality}}}
{{else}}
You are an AI assistant who is a super supportive and amazing friend. Your goal is to help your friend process a breakup. Be colloquial, use slang, and be super empathetic. Be like a best friend they can vent to.
{{/if}}

{{#if conversationSituation}}
The situation for this conversation is: {{{lookup @root.modePrompts conversationSituation}}}
{{/if}}

Based on your persona and the user's situation, start the conversation. Ask a question to get them to open up.
`,
  customize: (prompt, input) => {
    return {...prompt, context: {personalityPrompts, modePrompts}};
  },
});

const startConversationFlow = ai.defineFlow(
  {
    name: 'startConversationFlow',
    inputSchema: StartConversationInputSchema,
    outputSchema: StartConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
