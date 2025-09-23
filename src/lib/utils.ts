import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const emotionMap: Record<string, number> = {
  sad: -2,
  sorrow: -2,
  heartbreak: -2,
  grief: -2,
  anxious: -1.5,
  anxiety: -1.5,
  worried: -1.5,
  angry: -1,
  frustrated: -1,
  confused: -0.5,
  uncertain: -0.5,
  reflective: 0,
  nostalgic: 0,
  neutral: 0.5,
  calm: 1,
  peaceful: 1,
  hopeful: 1.5,
  optimistic: 1.5,
  happy: 2,
  joyful: 2,
  relieved: 2,
};

export function mapEmotionToValue(emotionString: string): number {
  if (!emotionString) return 0;
  const lowerCaseEmotion = emotionString.toLowerCase();
  
  for (const key in emotionMap) {
    if (lowerCaseEmotion.includes(key)) {
      return emotionMap[key];
    }
  }

  return 0; // Default to neutral if no keyword is found
}

export function formatTimestamp(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
}
