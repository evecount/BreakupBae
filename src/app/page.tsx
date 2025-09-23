'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useSessionStorage } from '@/hooks/use-session-storage';
import type { BreakupContext } from '@/lib/types';
import Logo from '@/components/logo';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ShieldCheck } from 'lucide-react';

const formSchema = z.object({
  exPartnerName: z.string().min(1, 'Please enter a name or nickname.'),
  breakupConditions: z
    .string()
    .min(10, 'Please describe the situation in a bit more detail.'),
});

export default function WelcomePage() {
  const router = useRouter();
  const [context, setContext] = useSessionStorage<BreakupContext | null>('breakup-context', null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      exPartnerName: '',
      breakupConditions: '',
    },
  });

  useEffect(() => {
    if (context) {
      router.replace('/chat');
    }
  }, [context, router]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    setContext(values);
    router.push('/chat');
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 md:p-8 bg-background">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="items-center text-center">
            <Logo />
            <CardTitle className="font-headline text-3xl mt-4">
              Welcome to Healing Texts
            </CardTitle>
            <CardDescription className="font-body">
              A safe space to navigate your feelings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6">
              <ShieldCheck className="h-4 w-4" />
              <AlertTitle>Your Privacy Matters</AlertTitle>
              <AlertDescription>
                This is a private, one-time conversation. We don't save your
                chat history. Once you close this window, the data is gone forever.
              </AlertDescription>
            </Alert>
            <p className="text-sm text-muted-foreground mb-6 text-center">
              To get started, tell us a little about your situation. This helps
              the AI provide more personalized and understanding responses.
            </p>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="exPartnerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ex-partner's Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Alex" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="breakupConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>About the Breakup</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., It was mutual but it still hurts."
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <CardFooter className="p-0 pt-4">
                  <Button type="submit" className="w-full">
                    Start Healing
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
