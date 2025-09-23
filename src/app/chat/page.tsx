'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { getAiChatResponse, getSuggestionsForMood } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
} from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useSessionStorage } from '@/hooks/use-session-storage';
import type { BreakupContext, EmotionPoint, Message, MoodSuggestion } from '@/lib/types';
import { cn, mapEmotionToValue } from '@/lib/utils';

const formSchema = z.object({
  message: z.string().min(1),
});

export default function ChatPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [context] = useSessionStorage<BreakupContext | null>('breakup-context', null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [emotionHistory, setEmotionHistory] = useState<EmotionPoint[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(false);
  const [moodSuggestion, setMoodSuggestion] = useState<MoodSuggestion | null>(null);
  const [isPending, startTransition] = useTransition();

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: '',
    },
  });

  useEffect(() => {
    if (!context) {
      router.replace('/');
    }
  }, [context, router]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Create a new message from the user's input and add it to the state.
    const newMessage: Message = {
      id: crypto.randomUUID(),
      text: values.message,
      sender: 'user',
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    form.reset();
    setIsAiTyping(true);

    startTransition(async () => {
      if (!context) return;
      const result = await getAiChatResponse(
        newMessage.text,
        context,
        messages
      );

      if ('error' in result) {
        toast({
          variant: 'destructive',
          title: 'Oh no!',
          description: result.error,
        });
        // Remove the user message if AI fails
        setMessages(messages);
      } else {
        const aiMessage: Message = {
          id: crypto.randomUUID(),
          text: result.aiResponse,
          sender: 'ai',
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, aiMessage]);

        const emotionValue = mapEmotionToValue(result.emotion);
        const newEmotionPoint: EmotionPoint = {
          timestamp: Date.now(),
          emotion: result.emotion,
          value: emotionValue,
        };
        setEmotionHistory(prev => [...prev, newEmotionPoint]);
      }
      setIsAiTyping(false);
    });
  }

  const handleGetSuggestion = async () => {
    if (!context) return;

    const lastUserMessage = [...messages].reverse().find(m => m.sender === 'user');
    const lastEmotion = emotionHistory[emotionHistory.length - 1];

    if (!lastUserMessage || !lastEmotion) {
      toast({
        title: 'Not enough context',
        description: 'Chat a little more before asking for a suggestion.',
      });
      return;
    }

    setIsSuggestionLoading(true);
    const result = await getSuggestionsForMood(lastEmotion.emotion, lastUserMessage.text, context);
    if (result && 'contentSuggestions' in result) {
      setMoodSuggestion(result);
    } else if (result && 'error' in result) {
      toast({
          variant: 'destructive',
          title: 'Suggestion Failed',
          description: result.error,
      });
    }
    setIsSuggestionLoading(false);
  };


  return (
    <div className="h-full flex flex-col">
      <header className="p-4 border-b flex justify-between items-center bg-card">
        <div>
            <h1 className="text-xl font-headline font-semibold">
                {context?.exPartnerName}
            </h1>
            <p className="text-xs text-muted-foreground">Your private conversation</p>
        </div>
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleGetSuggestion} disabled={isSuggestionLoading}>
                    {isSuggestionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Sparkles className="mr-2 h-4 w-4" />}
                    Feeling stuck?
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">A little something for you</DialogTitle>
                    <DialogDescription>Based on how you're feeling, here are a few ideas.</DialogDescription>
                </DialogHeader>
                <div className="prose prose-sm dark:prose-invert max-h-[60vh] overflow-y-auto">
                    {moodSuggestion ? (
                      <div dangerouslySetInnerHTML={{ __html: moodSuggestion.contentSuggestions.replace(/\n/g, '<br />') }} />
                    ) : (
                      <p>No suggestions available right now. Try again after chatting a bit more.</p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
      </header>
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-4 sm:p-6 space-y-6">
          {messages.map(message => (
            <div
              key={message.id}
              className={cn(
                'flex items-end gap-2',
                message.sender === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'max-w-md rounded-2xl px-4 py-3 shadow-md animate-in fade-in zoom-in-95',
                  message.sender === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-none'
                    : 'bg-card text-card-foreground rounded-bl-none'
                )}
              >
                <p className="text-sm">{message.text}</p>
              </div>
            </div>
          ))}
          {isAiTyping && (
            <div className="flex items-end gap-2 justify-start">
              <div className="max-w-xs rounded-2xl px-4 py-3 bg-card text-card-foreground rounded-bl-none">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse"></span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-card">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2">
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Textarea
                      placeholder="Type your message..."
                      className="resize-none"
                      rows={1}
                      {...field}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            form.handleSubmit(onSubmit)();
                        }
                      }}
                      disabled={isAiTyping}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button type="submit" size="icon" disabled={isAiTyping || isPending || !form.formState.isValid}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
