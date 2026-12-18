import 'server-only';
import { ingestClient } from '@/shared/api/clients';
import type { VideoPage, VideoStats } from '@/shared/api/types';
import { env } from '@/shared/lib/env';
import { mockVideoPage, mockVideoStats } from './lib/mock';
import type { VideoQuery } from './lib/query';

export class BackendError extends Error {}

export async function getVideos(query: VideoQuery): Promise<VideoPage> {
  if (!env.INGEST_API_URL) return mockVideoPage(query);
  const client = ingestClient(env.INGEST_API_URL, { revalidate: 30, tags: ['videos'] });
  const { data, error } = await client.GET('/videos', {
    params: {
      query: {
        hours: query.hours,
        page: query.page,
        page_size: query.size,
        sort: query.sort,
        order: query.order,
        q: query.q,
        min_views: query.minViews,
      },
    },
  });
  if (!data) throw new BackendError(`event-ingest /videos failed: ${JSON.stringify(error)}`);
  return data;
}

/** null when the video does not exist (the page answers 404). */
export async function getVideoStats(videoId: string, hours = 48): Promise<VideoStats | null> {
  if (!env.INGEST_API_URL) return mockVideoStats(videoId, hours);
  const client = ingestClient(env.INGEST_API_URL, { revalidate: 60, tags: [`video:${videoId}`] });
  const { data, error, response } = await client.GET('/stats/{video_id}', {
    params: { path: { video_id: videoId }, query: { hours } },
  });
  if (data) return data.total_views + data.total_clicks > 0 ? data : null;
  if (response.status === 404) return null;
  throw new BackendError(`event-ingest /stats failed: ${JSON.stringify(error)}`);
}

export async function getTopVideos(
  sort: VideoQuery['sort'],
  limit = 10,
): Promise<VideoPage['items']> {
  const page = await getVideos({
    page: 1,
    size: 25,
    sort,
    order: 'desc',
    q: '',
    minViews: sort === 'avg_rating' ? 100 : 0, // a 5.0 from two viewers is not a top video
    hours: 24,
  });
  return page.items.slice(0, limit);
}
