'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles, Send, Loader2, Paperclip, X, Youtube } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Image from 'next/image';
import Link from 'next/link';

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
import type { Message, MoodSuggestion } from '@/lib/types';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/app-layout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  message: z.string().min(1),
});

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-card">
      <div className="max-w-md">
        <h1 className="text-4xl font-headline font-bold mb-4">hey, i'm breakupbae</h1>
        <p className="text-muted-foreground mb-8">
         Spill the tea. Vent. Get it all out. I'm here to listen and tell you how it is.
        </p>
        <Button onClick={onStart} size="lg">Let's Talk</Button>
        <p className="text-xs text-muted-foreground mt-8">
            Your privacy is important. Conversations are not saved and are completely anonymous.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
            Get an honest, unvarnished perspective on the situation without being tangled up in social obligations.
        </p>
      </div>
    </div>
  )
}

export default function ChatPage() {
  const { toast } = useToast();
  const [hasStarted, setHasStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(false);
  const [moodSuggestion, setMoodSuggestion] = useState<MoodSuggestion | null>(null);
  const [isPending, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [aiPersonality, setAiPersonality] = useState('Supportive Bestie');
  const [conversationSituation, setConversationSituation] = useState('Drunk Text');

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: '',
    },
  });

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setImageData(dataUrl);
        setImagePreview(URL.createObjectURL(file));
      };
      reader.readAsDataURL(file);
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Create a new message from the user's input and add it to the state.
    const newMessage: Message = {
      id: crypto.randomUUID(),
      text: values.message,
      sender: 'user',
      timestamp: Date.now(),
      imageUrl: imagePreview || undefined,
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    form.reset();
    setIsAiTyping(true);

    const attachedImageData = imageData;
    setImagePreview(null);
    setImageData(null);


    startTransition(async () => {
      const result = await getAiChatResponse(
        newMessage.text,
        undefined,
        messages,
        attachedImageData ?? undefined,
        aiPersonality,
        conversationSituation,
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
          mediaUrl: result.mediaUrl,
        };
        setMessages(prev => [...prev, aiMessage]);
      }
      setIsAiTyping(false);
    });
  }

  const handleGetSuggestion = async () => {
    const lastUserMessage = [...messages].reverse().find(m => m.sender === 'user');

    if (!lastUserMessage) {
      toast({
        title: 'Not enough context',
        description: 'Chat a little more before asking for a suggestion.',
      });
      return;
    }

    setIsSuggestionLoading(true);
    const result = await getSuggestionsForMood('unknown', lastUserMessage.text);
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


  if (!hasStarted) {
    return (
      <AppLayout>
          <WelcomeScreen onStart={() => setHasStarted(true)} />
      </AppLayout>
    )
  }

  return (
    <AppLayout>
        <div className="h-full flex flex-col">
        <header className="p-4 border-b flex justify-between items-center bg-card flex-wrap gap-4">
            <div className="flex items-center gap-4">
                <div>
                    <h1 className="text-xl font-headline font-semibold">
                        breakupbae
                    </h1>
                    <p className="text-xs text-muted-foreground">Your private conversation</p>
                </div>
            </div>
            <div className='flex items-center gap-4 flex-wrap'>
                <div className='grid w-full max-w-[180px] items-center gap-1.5'>
                  <Label htmlFor="persona">Persona</Label>
                  <Select value={aiPersonality} onValueChange={setAiPersonality} name="persona">
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="AI Personality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Supportive Bestie">Supportive Bestie</SelectItem>
                      <SelectItem value="Wise Stranger">Wise Stranger</SelectItem>
                      <SelectItem value="Chatty Cabbie">Chatty Cabbie</SelectItem>
                      <SelectItem value="Ride or Die">Ride or Die</SelectItem>
                      <SelectItem value="They said WHAT?!">They said WHAT?!</SelectItem>
                      <SelectItem value="You deserve better">You deserve better</SelectItem>
                      <SelectItem value="Doing an Adele">Doing an Adele</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                 <div className='grid w-full max-w-[180px] items-center gap-1.5'>
                  <Label htmlFor='situation'>Situation</Label>
                  <Select value={conversationSituation} onValueChange={setConversationSituation} name="situation">
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Conversation Situation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Drunk Text">Drunk Text</SelectItem>
                      <SelectItem value="On Public Transport">On Public Transport</SelectItem>
                      <SelectItem value="Lying in Bed">Lying in Bed</SelectItem>
                      <SelectItem value="Just Broke Up">Just Broke Up</SelectItem>
                      <SelectItem value="Best Friend Call">Best Friend Call</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleGetSuggestion} disabled={isSuggestionLoading} className="self-end">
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
            </div>
        </header>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
            <div className="p-4 sm:p-6 space-y-6">
            {messages.length === 0 && (
                <div className="flex items-end gap-2 justify-start">
                    <div className="max-w-md rounded-2xl px-4 py-3 shadow-md animate-in fade-in zoom-in-95 bg-card text-card-foreground rounded-bl-none">
                        <p className="text-sm">Hey, I'm here for you. What's on your mind? Tell me everything.</p>
                    </div>
                </div>
            )}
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
                    {message.imageUrl && (
                        <Image src={message.imageUrl} alt="Uploaded content" width={300} height={300} className="rounded-md mb-2" />
                    )}
                    <p className="text-sm">{message.text}</p>
                    {message.mediaUrl && message.sender === 'ai' && (
                       <Link href={message.mediaUrl} target="_blank" rel="noopener noreferrer" className="mt-2 text-sm text-blue-500 hover:underline flex items-center gap-2">
                            <Youtube className="h-5 w-5" />
                            Watch on YouTube
                       </Link>
                    )}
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
            {imagePreview && (
                <div className="relative mb-2 w-24 h-24">
                <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="cover" className="rounded-md" />
                <Button
                    variant="ghost"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-slate-800 hover:bg-slate-900 text-white"
                    onClick={() => {
                        setImagePreview(null);
                        setImageData(null);
                        if(fileInputRef.current) fileInputRef.current.value = "";
                    }}
                >
                    <X className="h-4 w-4" />
                </Button>
                </div>
            )}
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2">
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isAiTyping}
                >
                    <Paperclip className="h-4 w-4" />
                </Button>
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
                                if(form.getValues('message') || imagePreview) {
                                    form.handleSubmit(onSubmit)();
                                }
                            }
                        }}
                        disabled={isAiTyping}
                        />
                    </FormControl>
                    </FormItem>
                )}
                />
                <Button type="submit" size="icon" disabled={isAiTyping || isPending || (!form.formState.isValid && !imagePreview)}>
                <Send className="h-4 w-4" />
                </Button>
            </form>
            </Form>
        </div>
        </div>
    </AppLayout>
  );
}
