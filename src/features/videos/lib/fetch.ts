import type { VideoPage } from '@/shared/api/types';
import { toSearchParams, type VideoQuery } from './query';

/** Browser side: goes through our /api/videos route (auth, validation, backend URL stay on the server). */
export async function fetchVideos(query: VideoQuery, signal?: AbortSignal): Promise<VideoPage> {
  const response = await fetch(`/api/videos?${toSearchParams(query).toString()}`, { signal });
  if (!response.ok) throw new Error(`Не удалось загрузить видео (HTTP ${response.status})`);
  return (await response.json()) as VideoPage;
}

export const videosKey = (query: VideoQuery) => ['videos', query] as const;
