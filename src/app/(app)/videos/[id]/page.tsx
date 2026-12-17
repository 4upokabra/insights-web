import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getTopVideos, getVideoStats } from '@/features/videos/api';
import { ChartSection } from '@/features/videos/components/chart-section';
import { formatNumber } from '@/shared/lib/utils';
import { Skeleton } from '@/shared/ui/skeleton';
import { Stat } from '@/shared/ui/stat';

// ISR: the page is static and rebuilt in the background at most once a minute.
export const revalidate = 60;

type Params = Promise<{ id: string }>;

/** The 20 most viewed videos are rendered at build time, the rest on first visit. */
export async function generateStaticParams(): Promise<{ id: string }[]> {
  try {
    return (await getTopVideos('views', 20)).map((v) => ({ id: v.video_id }));
  } catch {
    return []; // backend unavailable at build time: render everything on demand
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function VideoPage({ params }: { params: Params }) {
  const { id } = await params;
  const stats = await getVideoStats(id, 48);
  if (!stats) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline gap-4">
        <h1 className="text-2xl font-bold tracking-tight">{id}</h1>
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:underline">
          ← ко всем видео
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Просмотры за 48 ч" value={formatNumber(stats.total_views)} />
        <Stat label="Клики за 48 ч" value={formatNumber(stats.total_clicks)} />
        <Stat label="Средний рейтинг" value={stats.avg_rating?.toFixed(2) ?? '—'} />
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ChartSection videoId={id} />
      </Suspense>
    </div>
  );
}
