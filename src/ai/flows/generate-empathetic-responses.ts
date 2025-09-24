'use server';
/**
 * @fileOverview AI flow for generating empathetic and supportive responses based on user messages.
 *
 * - generateEmpatheticResponse - A function that generates empathetic responses.
 */

import {ai} from '@/ai/genkit';
import type {
  GenerateEmpatheticResponseInput,
  GenerateEmpatheticResponseOutput,
} from '@/lib/types';
import {
  GenerateEmpatheticResponseInputSchema,
  GenerateEmpatheticResponseOutputSchema,
} from '@/lib/types';
import {personalityPrompts, modePrompts} from '@/ai/prompts';

export async function generateEmpatheticResponse(
  input: GenerateEmpatheticResponseInput
): Promise<GenerateEmpatheticResponseOutput> {
  return generateEmpatheticResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEmpatheticResponsePrompt',
  input: {schema: GenerateEmpatheticResponseInputSchema},
  output: {schema: GenerateEmpatheticResponseOutputSchema},
  prompt: `{{#if aiPersonality}}
{{{lookup @root.personalityPrompts aiPersonality}}}
{{else}}
You are an AI assistant who is a super supportive and amazing friend. Your goal is to help your friend process a breakup. Be colloquial, use slang, and be super empathetic. Be like a best friend they can vent to.
{{/if}}

{{#if conversationMode}}
The situation for this conversation is: {{{lookup @root.modePrompts conversationMode}}}
{{/if}}

  Your friend just sent you this message:
  "{{{userMessage}}}"
  
  {{#if photoDataUri}}
  They also sent you this screenshot:
  {{media url=photoDataUri}}
  {{/if}}

  Here are some of your past conversations:
  {{{pastConversations}}}

  Now, respond to your friend. Validate their feelings, offer support, and maybe some light-hearted advice if it feels right.
  `,
  customize: (prompt, input) => {
    return {...prompt, context: {personalityPrompts, modePrompts}};
  },
});

const generateEmpatheticResponseFlow = ai.defineFlow(
  {
    name: 'generateEmpatheticResponseFlow',
    inputSchema: GenerateEmpatheticResponseInputSchema,
    outputSchema: GenerateEmpatheticResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
