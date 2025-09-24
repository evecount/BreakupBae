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
  message: z
    .string()
    .describe('The last message sent by the user.'),
});
export type ProvideMoodSuggestionsInput = z.infer<
  typeof ProvideMoodSuggestionsInputSchema
>;

const ProvideMoodSuggestionsOutputSchema = z.object({
  contentSuggestions: z
    .string()
    .describe(
      'A list of content suggestions (movies, books, music, playlists, dating apps, etc.) aligned with the user\'s mood, including a brief explanation of why each suggestion is suitable.'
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
  prompt: `You are an AI assistant and a great friend. Your friend is going through a breakup and you're there to help them find some distractions.

Your friend's last message was: "{{{message}}}"

Based on that, give some suggestions for movies, books, music, or a themed playlist (like a "sad songs" or "empowerment anthems" playlist from Spotify or YouTube) that might help them feel better. 
If it feels like they might be ready to move on, you could also gently suggest some popular dating apps as an option for the future.
Keep it light and friendly. Think about what you'd suggest to a real friend.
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
