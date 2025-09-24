export type BreakupContext = {
  exPartnerName: string;
  breakupConditions: string;
};

export type Message = {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
  imageUrl?: string;
  mediaUrl?: string;
};

export type EmotionPoint = {
  timestamp: number;
  emotion: string;
  value: number;
};

export type MoodSuggestion = {
  contentSuggestions: string;
};
