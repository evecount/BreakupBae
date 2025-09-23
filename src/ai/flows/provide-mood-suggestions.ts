'use server';

/**
 * @fileOverview A flow to provide mood-aligned content suggestions.
 *
 * - provideMoodSuggestions - A function that provides content suggestions based on the user's mood.
 * - ProvideMoodSuggestionsInput - The input type for the provideMoodSuggestions function.
 * - ProvideMoodSuggestionsOutput - The return type for the provideMoodSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideMoodSuggestionsInputSchema = z.object({
  mood: z
    .string()
    .describe(
      'The current mood of the user. e.g. sad, angry, happy, anxious, etc.'
    ),
  message: z
    .string()
    .describe('The last message sent by the user.'),
  breakupCondition: z
    .string()
    .optional()
    .describe(
      'The condition of their breakup, such as amicable or sad, to tailor the AI responses.'
    ),
});
export type ProvideMoodSuggestionsInput = z.infer<
  typeof ProvideMoodSuggestionsInputSchema
>;

const ProvideMoodSuggestionsOutputSchema = z.object({
  contentSuggestions: z
    .string()
    .describe(
      'A list of content suggestions (movies, books, music, etc.) aligned with the user\'s mood, including a brief explanation of why each suggestion is suitable.'
    ),
});
export type ProvideMoodSuggestionsOutput = z.infer<
  typeof ProvideMoodSuggestionsOutputSchema
>;

export async function provideMoodSuggestions(
  input: ProvideMoodSuggestionsInput
): Promise<ProvideMoodSuggestionsOutput> {
  return provideMoodSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideMoodSuggestionsPrompt',
  input: {schema: ProvideMoodSuggestionsInputSchema},
  output: {schema: ProvideMoodSuggestionsOutputSchema},
  prompt: `You are an AI assistant designed to provide content suggestions based on the user's current mood.  The suggestions should be tailored to help them find healthy distractions and coping mechanisms during a breakup. Consider the breakup condition to tailor the suggestions appropriately.

Current Mood: {{{mood}}}
Last Message: {{{message}}}
Breakup Condition: {{{breakupCondition}}}

Provide a list of content suggestions, including movies, books, and music, with a brief explanation of why each suggestion is suitable for the user's current mood. Focus on content that promotes healing, relaxation, or positive emotions.
`,
});

const provideMoodSuggestionsFlow = ai.defineFlow(
  {
    name: 'provideMoodSuggestionsFlow',
    inputSchema: ProvideMoodSuggestionsInputSchema,
    outputSchema: ProvideMoodSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
