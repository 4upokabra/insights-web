import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { getVideoStats } from '../api';
import ViewsChart from './views-chart';

/**
 * Async Server Component behind <Suspense>: the page shell and the headline
 * numbers stream first, the week-long series follows when it is ready.
 */
export async function ChartSection({ videoId }: { videoId: string }) {
  const stats = await getVideoStats(videoId, 168);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Просмотры по часам</CardTitle>
        <CardDescription>Последние 7 дней, UTC</CardDescription>
      </CardHeader>
      <CardContent>
        {stats ? <ViewsChart series={stats.series} /> : <p>Нет данных за неделю.</p>}
      </CardContent>
    </Card>
  );
}
