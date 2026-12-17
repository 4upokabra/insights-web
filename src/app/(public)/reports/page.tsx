import type { Metadata } from 'next';
import Link from 'next/link';
import { getTopVideos } from '@/features/videos/api';
import type { VideoSummary } from '@/shared/api/types';
import { formatNumber } from '@/shared/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

export const metadata: Metadata = { title: 'Отчёт за сутки' };

// ISR: a static page, regenerated in the background at most every 5 minutes.
// Visitors always get cached HTML; nobody waits for ClickHouse.
export const revalidate = 300;

function TopList({ items, value }: { items: VideoSummary[]; value: (v: VideoSummary) => string }) {
  return (
    <ol className="flex flex-col gap-2 text-sm">
      {items.map((video, index) => (
        <li key={video.video_id} className="flex items-center gap-3">
          <span className="w-5 text-right text-muted-foreground">{index + 1}</span>
          <Link href={`/videos/${video.video_id}`} className="font-medium hover:underline">
            {video.video_id}
          </Link>
          <span className="ml-auto tabular-nums">{value(video)}</span>
        </li>
      ))}
    </ol>
  );
}

export default async function ReportsPage() {
  const [byViews, byRating] = await Promise.all([
    getTopVideos('views'),
    getTopVideos('avg_rating'),
  ]);
  const generatedAt = new Date().toISOString().replace('T', ' ').slice(0, 16);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Отчёт за сутки</h1>
        <p className="text-sm text-muted-foreground" data-testid="generated-at">
          Сформирован {generatedAt} UTC, обновляется раз в 5 минут
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Топ по просмотрам</CardTitle>
            <CardDescription>Последние 24 часа</CardDescription>
          </CardHeader>
          <CardContent>
            <TopList items={byViews} value={(v) => formatNumber(v.views)} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Топ по рейтингу</CardTitle>
            <CardDescription>Видео от 100 просмотров</CardDescription>
          </CardHeader>
          <CardContent>
            <TopList items={byRating} value={(v) => v.avg_rating?.toFixed(2) ?? '—'} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
