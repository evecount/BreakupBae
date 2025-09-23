import { AppLayout } from '@/components/app-layout';

export default function ProgressLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppLayout>{children}</AppLayout>;
}
