'use server';

import { generateEmpatheticResponse } from '@/ai/flows/generate-empathetic-responses';
import { analyzeUserMessages } from '@/ai/flows/analyze-user-messages';
import { findFunnyMedia } from '@/ai/flows/find-funny-media';
import { startConversation as startConversationFlow } from '@/ai/flows/start-conversation';
import { tailorResponsesToBreakupContext } from '@/ai/flows/tailor-responses-to-breakup-context';
import type { Message, EmotionPoint } from '@/lib/types';
import { revalidatePath } from 'next/cache';

export async function getAiChatResponse(
  userMessage: string,
  chatHistory: Message[],
  emotionHistory: EmotionPoint[],
  photoDataUri?: string,
  aiPersonality?: string,
  conversationMode?: string
): Promise<
  | {
      aiResponse: string;
      emotion: string;
      mediaUrl?: string;
      newAiPersonality?: string;
    }
  | { error: string }
> {
  try {
    let currentAiPersonality = aiPersonality;
    let newAiPersonality: string | undefined = undefined;

    // If a photo is uploaded, we assume it's for context with a specific persona
    if (photoDataUri && (aiPersonality === 'Chatty Cabbie')) {
        const response = await tailorResponsesToBreakupContext({
            userMessage,
            exName: "your ex", // Placeholder, can be improved later
            breakupConditions: "The user has uploaded a screenshot of your conversation.",
            photoDataUri,
            aiPersonality,
        });

        const analysis = await analyzeUserMessages({
            messages: userMessage,
        });

        return {
            aiResponse: response.aiResponse,
            emotion: analysis.emotionalState,
        };
    }

    const funnyMediaResult = await findFunnyMedia({ message: userMessage });
    if (funnyMediaResult.mediaUrl) {
      return {
        aiResponse: funnyMediaResult.response,
        mediaUrl: funnyMediaResult.mediaUrl,
        emotion: 'humor', // Assign a specific emotion for funny interactions
      }
    }

    // Progressive emotion logic
    if (
      currentAiPersonality === 'Supportive Bestie' &&
      emotionHistory.length > 1
    ) {
      const lastTwoEmotions = emotionHistory.slice(-2);
      const isEscalating = lastTwoEmotions.every(e => e.value < -0.5); // e.g., angry, sad
      if (isEscalating) {
        newAiPersonality = 'They said WHAT?!';
        currentAiPersonality = newAiPersonality;
      }
    }


    const pastConversations = chatHistory
      .slice(-10) // Limit history to last 10 messages for context
      .map(msg => `${msg.sender}: ${msg.text}`)
      .join('\n');

    const [response, analysis] = await Promise.all([
      generateEmpatheticResponse({
        userMessage,
        pastConversations,
        photoDataUri,
        aiPersonality: currentAiPersonality,
        conversationMode,
      }),
      analyzeUserMessages({
        messages: userMessage,
      }),
    ]);

    revalidatePath('/');
    revalidatePath('/progress');

    // Only return a new personality if it was changed by the logic, not by the user.
    const finalNewAiPersonality = newAiPersonality === aiPersonality ? undefined : newAiPersonality;


    return {
      aiResponse: response.aiResponse,
      emotion: analysis.emotionalState,
      newAiPersonality: finalNewAiPersonality,
    };
  } catch (error) {
    console.error('Error in getAiChatResponse:', error);
    return { error: 'Failed to get AI response. Please try again.' };
  }
}

export async function startConversation(
  aiPersonality: string,
  conversationSituation: string
): Promise<{ aiResponse:string } | { error: string }> {
  try {
    const result = await startConversationFlow({
      aiPersonality,
      conversationSituation,
    });
    return result;
  } catch (error) {
    console.error('Error in startConversation:', error);
    return { error: 'Failed to start conversation. Please try again.' };
  }
}
