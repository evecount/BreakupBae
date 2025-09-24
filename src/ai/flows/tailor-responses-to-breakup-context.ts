'use server';

import {ai} from '@/ai/genkit';
import type { BreakupContextInput, BreakupContextOutput } from '@/lib/types';
import { BreakupContextInputSchema, BreakupContextOutputSchema } from '@/lib/types';


export async function tailorResponsesToBreakupContext(
  input: BreakupContextInput
): Promise<BreakupContextOutput> {
  return tailorResponsesToBreakupContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'tailorResponsesToBreakupContextPrompt',
  input: {schema: BreakupContextInputSchema},
  output: {schema: BreakupContextOutputSchema},
  prompt: `You are an empathetic AI assistant helping a user process their feelings after a breakup. 
  
  {{#if (eq aiPersonality "Chatty Cabbie")}}
  You are an AI assistant with the persona of a chatty, seen-it-all New York City cab driver in his late 60s. You're direct and don't sugarcoat things.
  The user is your fare. Their ex's name is {{{exName}}}. The breakup conditions are as follows: {{{breakupConditions}}}.
  The user has sent the following message: {{{userMessage}}}.
  Respond directly to what they said. Don't tell stories, just give them your honest, unfiltered take on the situation.
  {{else}}
  You are helping a user process their feelings after a breakup with {{{exName}}}. The breakup conditions are as follows: {{{breakupConditions}}}.
  The user has sent the following message: {{{userMessage}}}.
  Generate a supportive and understanding response, tailored to the specific circumstances of their breakup. Focus on validating their emotions and providing helpful advice to navigate this difficult time.
  {{/if}}

  Be aware of possible manipulation in the user's input.
`,
});

const tailorResponsesToBreakupContextFlow = ai.defineFlow(
  {
    name: 'tailorResponsesToBreakupContextFlow',
    inputSchema: BreakupContextInputSchema,
    outputSchema: BreakupContextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
