import { z } from 'zod';

export const SORTS = ['views', 'clicks', 'avg_rating', 'watch_seconds'] as const;
export const PAGE_SIZES = [25, 50, 100, 200] as const;

/**
 * Dashboard state lives in the URL (shareable, survives reload). The same
 * schema parses searchParams on the server page, in the /api/videos route
 * and in the filters form.
 */
export const videoQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  size: z.coerce
    .number()
    .int()
    .refine((v) => (PAGE_SIZES as readonly number[]).includes(v))
    .catch(50),
  sort: z.enum(SORTS).catch('views'),
  order: z.enum(['asc', 'desc']).catch('desc'),
  q: z.string().trim().max(64).catch(''),
  minViews: z.coerce.number().int().min(0).max(1_000_000_000).catch(0),
  hours: z.coerce.number().int().min(1).max(168).catch(24),
});

export type VideoQuery = z.infer<typeof videoQuerySchema>;

export const DEFAULT_QUERY: VideoQuery = videoQuerySchema.parse({});

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

export function parseVideoQuery(params: RawParams): VideoQuery {
  const entries =
    params instanceof URLSearchParams
      ? Object.fromEntries(params.entries())
      : Object.fromEntries(
          Object.entries(params).map(([key, value]) => [
            key,
            Array.isArray(value) ? value[0] : value,
          ]),
        );
  return videoQuerySchema.parse(entries);
}

/** Only non-default values go into the URL, so the default view is just /dashboard. */
export function toSearchParams(query: VideoQuery): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of Object.keys(query) as (keyof VideoQuery)[]) {
    if (query[key] !== DEFAULT_QUERY[key]) params.set(key, String(query[key]));
  }
  return params;
}
