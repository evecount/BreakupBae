'use server';

/**
 * @fileOverview A flow to find funny media based on the user's message.
 *
 * - findFunnyMedia - A function that finds a funny video and returns a response.
 * - FindFunnyMediaInput - The input type for the findFunnyMedia function.
 * - FindFunnyMediaOutput - The return type for the findFunnyMedia function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const findYoutubeVideo = ai.defineTool(
  {
    name: 'findYoutubeVideo',
    description: 'Finds a YouTube video based on a search query.',
    inputSchema: z.object({
      query: z.string().describe('The search query for the YouTube video.'),
    }),
    outputSchema: z.object({
      url: z.string().describe('The URL of the YouTube video found.'),
    }),
  },
  async (input) => {
    // In a real app, you would implement a call to the YouTube API here.
    // For this prototype, we'll return a placeholder video.
    // This example is a popular funny video about animals.
    return {
      url: 'https://www.youtube.com/watch?v=s5-4I_d223c',
    };
  }
)

const FindFunnyMediaInputSchema = z.object({
  message: z.string().describe('The user message to analyze for funny content.'),
});
export type FindFunnyMediaInput = z.infer<typeof FindFunnyMediaInputSchema>;

const FindFunnyMediaOutputSchema = z.object({
  response: z.string().describe('A short, funny text response (e.g., "LMAO", "LOL").'),
  mediaUrl: z.string().optional().describe('The URL of the funny media found.'),
});
export type FindFunnyMediaOutput = z.infer<typeof FindFunnyMediaOutputSchema>;

export async function findFunnyMedia(
  input: FindFunnyMediaInput
): Promise<FindFunnyMediaOutput> {
  return findFunnyMediaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findFunnyMediaPrompt',
  tools: [findYoutubeVideo],
  input: {schema: FindFunnyMediaInputSchema},
  output: {schema: FindFunnyMediaOutputSchema},
  prompt: `You are an AI assistant who is a supportive friend. Your friend just sent you a message. 
  
  Message: "{{{message}}}"
  
  If the message is funny, respond with a short, appropriate reaction like "LMAO" or "LOL". 
  Then, use the findYoutubeVideo tool to find a funny YouTube video that is relevant to the topic of your friend's message.
  If the message is not funny, just respond with "Not funny." and no media URL.
  `,
});


const findFunnyMediaFlow = ai.defineFlow(
  {
    name: 'findFunnyMediaFlow',
    inputSchema: FindFunnyMediaInputSchema,
    outputSchema: FindFunnyMediaOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
