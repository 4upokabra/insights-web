import { askRequestSchema } from '@/features/chat/lib/schema';
import { mockAsk } from '@/features/chat/lib/mock';
import { gatewayClient } from '@/shared/api/clients';
import { env } from '@/shared/lib/env';

/** Questions over the documents loaded into llm-gateway (RAG), with citations. */
export async function POST(request: Request) {
  const parsed = askRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (!env.GATEWAY_API_URL) return Response.json(mockAsk(parsed.data.question));

  const client = gatewayClient(env.GATEWAY_API_URL, env.GATEWAY_API_KEY);
  const { data, error, response } = await client.POST('/v1/ask', {
    body: { question: parsed.data.question, model: 'auto' },
  });
  if (!data) {
    console.error('gateway /v1/ask failed', response.status, error);
    return Response.json({ error: `gateway: HTTP ${response.status}` }, { status: 502 });
  }
  return Response.json(data);
}
