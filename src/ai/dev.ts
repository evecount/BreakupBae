import { config } from 'dotenv';
config();

import '@/ai/flows/generate-empathetic-responses.ts';
import '@/ai/flows/tailor-responses-to-breakup-context.ts';
import '@/ai/flows/analyze-user-messages.ts';
import '@/ai/flows/find-funny-media.ts';
import '@/ai/flows/start-conversation.ts';
import '@/ai/prompts.ts';
