import type { VideoPage, VideoStats, VideoSummary } from '@/shared/api/types';
import type { VideoQuery } from './query';

/**
 * Deterministic demo data with the same semantics as event-ingest's /videos
 * and /stats: used when INGEST_API_URL is not set (demo deploy, E2E, Lighthouse).
 */
const TOTAL_VIDEOS = 5000;

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}

let videos: VideoSummary[] | null = null;

export function mockVideos(): VideoSummary[] {
  if (videos) return videos;
  const rand = mulberry32(42);
  videos = Array.from({ length: TOTAL_VIDEOS }, (_, i) => {
    const popularity = rand() ** 3; // long tail: a few hits, many quiet videos
    const views = Math.round(popularity * 50_000) + Math.round(rand() * 20);
    const rated = Math.round(views * 0.3 * rand());
    return {
      video_id: `video_${String(i).padStart(4, '0')}`,
      views,
      clicks: Math.round(views * (0.02 + rand() * 0.08)),
      avg_rating: rated > 0 ? Math.round((2.5 + rand() * 2.5) * 100) / 100 : null,
      watch_seconds: Math.round(views * (30 + rand() * 300)),
    };
  });
  return videos;
}

const SORT_VALUE: Record<VideoQuery['sort'], (v: VideoSummary) => number | null> = {
  views: (v) => v.views,
  clicks: (v) => v.clicks,
  avg_rating: (v) => v.avg_rating,
  watch_seconds: (v) => v.watch_seconds,
};

export function mockVideoPage(query: VideoQuery): VideoPage {
  const value = SORT_VALUE[query.sort];
  const direction = query.order === 'desc' ? -1 : 1;
  const rows = mockVideos()
    .filter((v) => v.video_id.startsWith(query.q) && v.views >= query.minViews)
    .sort((a, b) => {
      const x = value(a);
      const y = value(b);
      // NULLs last in both directions, as ClickHouse does by default
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return (x - y) * direction || a.video_id.localeCompare(b.video_id);
    });
  const start = (query.page - 1) * query.size;
  return {
    items: rows.slice(start, start + query.size),
    page: query.page,
    page_size: query.size,
    total: rows.length,
    hours: query.hours,
  };
}

export function mockVideoStats(videoId: string, hours: number): VideoStats | null {
  const video = mockVideos().find((v) => v.video_id === videoId);
  if (!video) return null;
  const rand = mulberry32(hashString(videoId));
  const now = new Date();
  now.setUTCMinutes(0, 0, 0);
  const series = Array.from({ length: hours }, (_, i) => {
    const hour = new Date(now.getTime() - (hours - 1 - i) * 3_600_000);
    const daily = 1 + 0.6 * Math.sin(((hour.getUTCHours() - 6) / 24) * 2 * Math.PI);
    const views = Math.max(0, Math.round((video.views / 24) * daily * (0.7 + rand() * 0.6)));
    return {
      hour: hour.toISOString(),
      views,
      clicks: Math.round(views * 0.05),
      avg_rating: video.avg_rating,
      watch_seconds: views * 90,
    };
  });
  return {
    video_id: videoId,
    hours,
    total_views: series.reduce((sum, h) => sum + h.views, 0),
    total_clicks: series.reduce((sum, h) => sum + h.clicks, 0),
    avg_rating: video.avg_rating,
    series,
    cached: false,
  };
}
