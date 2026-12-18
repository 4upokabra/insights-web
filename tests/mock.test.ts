import { describe, expect, it } from 'vitest';
import { mockVideoPage, mockVideoStats, mockVideos } from '@/features/videos/lib/mock';
import { DEFAULT_QUERY } from '@/features/videos/lib/query';

describe('mock data behaves like the backend', () => {
  it('is deterministic', () => {
    expect(mockVideos()[123]).toEqual(mockVideos()[123]);
    expect(mockVideos()).toHaveLength(5000);
  });

  it('filters by prefix and paginates', () => {
    const page = mockVideoPage({ ...DEFAULT_QUERY, q: 'video_00', size: 25, page: 2 });
    expect(page.total).toBe(100);
    expect(page.items).toHaveLength(25);
    expect(page.items.every((v) => v.video_id.startsWith('video_00'))).toBe(true);
  });

  it('sorts with NULL ratings last in both directions', () => {
    for (const order of ['asc', 'desc'] as const) {
      const all = Array.from(
        { length: 25 },
        (_, i) =>
          mockVideoPage({ ...DEFAULT_QUERY, sort: 'avg_rating', order, size: 200, page: i + 1 })
            .items,
      ).flat();
      expect(all).toHaveLength(5000);
      const ratings = all.map((v) => v.avg_rating);
      const firstNull = ratings.indexOf(null);
      const rated = (firstNull === -1 ? ratings : ratings.slice(0, firstNull)) as number[];
      if (firstNull !== -1) expect(ratings.slice(firstNull).every((r) => r === null)).toBe(true);
      expect(rated).toEqual([...rated].sort((a, b) => (order === 'asc' ? a - b : b - a)));
    }
  });

  it('returns hourly stats for a known video and null for an unknown one', () => {
    const stats = mockVideoStats('video_0001', 48);
    expect(stats?.series).toHaveLength(48);
    expect(stats?.total_views).toBe(stats?.series.reduce((sum, h) => sum + h.views, 0));
    expect(mockVideoStats('nope', 24)).toBeNull();
  });
});
