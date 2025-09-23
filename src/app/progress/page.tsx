'use client';

import { BarChartHorizontal, TrendingUp } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { useSessionStorage } from '@/hooks/use-session-storage';
import type { EmotionPoint } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useIsMobile } from '@/hooks/use-mobile';


const chartConfig = {
  emotion: {
    label: "Emotion Level",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function ProgressPage() {
  const [emotionHistory] = useSessionStorage<EmotionPoint[]>('emotion-history', []);
  const isMobile = useIsMobile();

  const chartData = emotionHistory.map(point => ({
    date: formatTimestamp(point.timestamp),
    emotion: point.value,
    fullEmotion: point.emotion,
  }));
  
  const averageEmotion = emotionHistory.length > 0
    ? emotionHistory.reduce((acc, curr) => acc + curr.value, 0) / emotionHistory.length
    : 0;

  const getTrend = () => {
    if (emotionHistory.length < 2) return "neutral";
    const firstHalf = emotionHistory.slice(0, Math.floor(emotionHistory.length / 2));
    const secondHalf = emotionHistory.slice(Math.floor(emotionHistory.length / 2));
    const firstAvg = firstHalf.reduce((acc, curr) => acc + curr.value, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((acc, curr) => acc + curr.value, 0) / secondHalf.length;
    if (secondAvg > firstAvg) return "positive";
    if (secondAvg < firstAvg) return "negative";
    return "neutral";
  }

  const trend = getTrend();

  return (
    <main className="flex-1 p-4 sm:p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-headline font-semibold">Your Progress</h1>
        <p className="text-muted-foreground">
          A look at your emotional journey over time.
        </p>
      </header>

      {emotionHistory.length > 1 ? (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5"/>
                        Emotion Trend
                    </CardTitle>
                    <CardDescription>
                        Your emotional state over the last {emotionHistory.length} entries.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-80 w-full">
                    <ChartContainer config={chartConfig} className="w-full h-full">
                        <LineChart 
                            data={chartData}
                            margin={{ top: 5, right: isMobile ? 0 : 20, left: isMobile ? -20: -10, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                fontSize={12}
                            />
                            <YAxis 
                                domain={[-2.5, 2.5]}
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                fontSize={12}
                                ticks={[-2, 0, 2]}
                                tickFormatter={(value) => {
                                    if (value === -2) return "Negative";
                                    if (value === 0) return "Neutral";
                                    if (value === 2) return "Positive";
                                    return "";
                                }}
                            />
                            <Tooltip
                                content={
                                    <ChartTooltipContent
                                        formatter={(value, name, props) => (
                                            <div className="flex flex-col">
                                                <span className="text-xs text-muted-foreground">{props.payload.date}</span>
                                                <span className="font-bold capitalize">{props.payload.fullEmotion}</span>
                                            </div>
                                        )}
                                    />
                                }
                            />
                            <Line 
                                type="monotone" 
                                dataKey="emotion" 
                                stroke="var(--color-emotion)" 
                                strokeWidth={2}
                                dot={false}
                            />
                        </LineChart>
                    </ChartContainer>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Overall, your emotional trend has been <span className={cn(
                      "font-bold",
                      trend === "positive" && "text-green-600",
                      trend === "negative" && "text-red-600",
                    )}>{trend}</span>.
                     Keep checking in to track your healing journey.
                  </p>
                </CardContent>
              </Card>

        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed rounded-lg">
          <BarChartHorizontal className="h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">Not enough data yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Start a conversation in the chat to see your progress here.
          </p>
        </div>
      )}
    </main>
  );
}
