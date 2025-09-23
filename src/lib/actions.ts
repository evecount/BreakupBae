'use server';

import { generateEmpatheticResponse } from '@/ai/flows/generate-empathetic-responses';
import { analyzeUserMessages } from '@/ai/flows/analyze-user-messages';
import { provideMoodSuggestions } from '@/ai/flows/provide-mood-suggestions';
import type { BreakupContext, Message, MoodSuggestion } from '@/lib/types';
import { revalidatePath } from 'next/cache';

export async function getAiChatResponse(
  userMessage: string,
  breakupContext: BreakupContext,
  chatHistory: Message[]
): Promise<{ aiResponse: string; emotion: string } | { error: string }> {
  try {
    const pastConversations = chatHistory
      .slice(-10) // Limit history to last 10 messages for context
      .map(msg => `${msg.sender}: ${msg.text}`)
      .join('\n');

    const [response, analysis] = await Promise.all([
      generateEmpatheticResponse({
        userMessage,
        breakupContext: breakupContext.breakupConditions,
        exPartnerName: breakupContext.exPartnerName,
        pastConversations,
      }),
      analyzeUserMessages({
        messages: userMessage,
        breakupContext: breakupContext.breakupConditions,
        exPartnerName: breakupContext.exPartnerName,
      }),
    ]);

    revalidatePath('/chat');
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

export async function getSuggestionsForMood(
  mood: string,
  lastMessage: string,
  breakupContext: BreakupContext
): Promise<MoodSuggestion | { error: string }> {
  try {
    const result = await provideMoodSuggestions({
      mood,
      message: lastMessage,
      breakupCondition: breakupContext.breakupConditions,
    });
    return result;
  } catch (error) {
    console.error('Error in getSuggestionsForMood:', error);
    return { error: 'Failed to get mood suggestions. Please try again.' };
  }
}
