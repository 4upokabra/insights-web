import { z } from 'zod';

const metricSchema = z.object({
  name: z.string().max(20),
  value: z.number(),
  rating: z.string().max(20).optional(),
  path: z.string().max(200),
});

export async function POST(request: Request) {
  const parsed = metricSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  // One JSON line per metric: easy to ship to Loki/ClickHouse later.
  console.info(JSON.stringify({ type: 'web-vital', ...parsed.data }));
  return new Response(null, { status: 204 });
}
