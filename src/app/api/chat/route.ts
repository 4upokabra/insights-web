import { chatRequestSchema } from '@/features/chat/lib/schema';
import { mockChatStream } from '@/features/chat/lib/mock';
import { env } from '@/shared/lib/env';

const SYSTEM_PROMPT =
  'Ты помощник аналитика видеоплатформы. Отвечай кратко и по делу, на языке вопроса.';

const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache, no-transform',
  'X-Accel-Buffering': 'no',
};

/**
 * Proxies the stream from llm-gateway as is. The API key is added here, on the
 * server: the browser never has it.
 */
export async function POST(request: Request) {
  const parsed = chatRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { messages } = parsed.data;

  if (!env.GATEWAY_API_URL) {
    const last = messages.at(-1)?.content ?? '';
    return new Response(mockChatStream(last), { headers: SSE_HEADERS });
  }

  const upstream = await fetch(`${env.GATEWAY_API_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.GATEWAY_API_KEY ?? ''}`,
    },
    body: JSON.stringify({
      model: 'auto',
      stream: true,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    }),
    signal: request.signal, // the user pressed "Stop": stop paying for tokens
  });
  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: `gateway: HTTP ${upstream.status}` }, { status: 502 });
  }
  return new Response(upstream.body, { headers: SSE_HEADERS });
}
