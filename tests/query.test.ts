import { describe, expect, it } from 'vitest';
import { DEFAULT_QUERY, parseVideoQuery, toSearchParams } from '@/features/videos/lib/query';

describe('video query in the URL', () => {
  it('falls back to defaults for missing or broken values', () => {
    const query = parseVideoQuery({ page: '-3', size: '13', sort: 'DROP TABLE', minViews: 'x' });
    expect(query).toEqual(DEFAULT_QUERY);
  });

  it('keeps valid values and takes the first of repeated params', () => {
    const query = parseVideoQuery({ page: '4', size: '100', sort: 'clicks', q: ['video_1', 'x'] });
    expect(query).toMatchObject({ page: 4, size: 100, sort: 'clicks', q: 'video_1' });
  });

  it('writes only non-default values back', () => {
    expect(toSearchParams(DEFAULT_QUERY).toString()).toBe('');
    expect(toSearchParams({ ...DEFAULT_QUERY, page: 2, q: 'v' }).toString()).toBe('page=2&q=v');
  });

  it('round-trips through URLSearchParams', () => {
    const query = { ...DEFAULT_QUERY, sort: 'avg_rating' as const, order: 'asc' as const };
    expect(parseVideoQuery(toSearchParams(query))).toEqual(query);
  });
});
