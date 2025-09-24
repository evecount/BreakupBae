'use server';

import { generateEmpatheticResponse } from '@/ai/flows/generate-empathetic-responses';
import { analyzeUserMessages } from '@/ai/flows/analyze-user-messages';
import { findFunnyMedia } from '@/ai/flows/find-funny-media';
import { startConversation as startConversationFlow } from '@/ai/flows/start-conversation';
import type { BreakupContext, Message } from '@/lib/types';
import { revalidatePath } from 'next/cache';

export async function getAiChatResponse(
  userMessage: string,
  breakupContext: BreakupContext | undefined,
  chatHistory: Message[],
  photoDataUri?: string,
  aiPersonality?: string,
  conversationMode?: string
): Promise<{ aiResponse: string; emotion: string, mediaUrl?: string } | { error: string }> {
  try {
    const funnyMediaResult = await findFunnyMedia({ message: userMessage });
    if (funnyMediaResult.mediaUrl) {
      return {
        aiResponse: funnyMediaResult.response,
        mediaUrl: funnyMediaResult.mediaUrl,
        emotion: 'humor', // Assign a specific emotion for funny interactions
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
        aiPersonality,
        conversationMode,
      }),
      analyzeUserMessages({
        messages: userMessage,
      }),
    ]);

    revalidatePath('/');
    revalidatePath('/progress');

    return {
      aiResponse: response.aiResponse,
      emotion: analysis.emotionalState,
    };
  } catch (error) {
    console.error('Error in getAiChatResponse:', error);
    return { error: 'Failed to get AI response. Please try again.' };
  }
}

export async function startConversation(
  aiPersonality: string,
  conversationSituation: string
): Promise<{ aiResponse: string } | { error: string }> {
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
