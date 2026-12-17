import type { Metadata } from 'next';
import { getVideos } from '@/features/videos/api';
import { VideosTable } from '@/features/videos/components/videos-table';
import { parseVideoQuery } from '@/features/videos/lib/query';

export const metadata: Metadata = { title: 'Дашборд' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Server Component: reads the filters from the URL and renders the first page
 * on the server. The table then continues in the browser (TanStack Query).
 */
export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const query = parseVideoQuery(await searchParams);
  const data = await getVideos(query);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Видео</h1>
      <VideosTable initialQuery={query} initialData={data} />
    </div>
  );
}
