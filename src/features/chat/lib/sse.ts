/**
 * Minimal SSE reader for OpenAI-style streams: yields the payload of each
 * `data:` line until `[DONE]`. Network chunks do not respect line boundaries,
 * so an incomplete line waits in the buffer for the next chunk.
 */
export async function* readSse(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newline = buffer.indexOf('\n');
      while (newline !== -1) {
        const line = buffer.slice(0, newline).replace(/\r$/, '');
        buffer = buffer.slice(newline + 1);
        if (line.startsWith('data:')) {
          const data = line.slice(5).trim();
          if (data === '[DONE]') return;
          if (data) yield data;
        }
        newline = buffer.indexOf('\n');
      }
    }
  } finally {
    reader.releaseLock();
  }
}

interface ChatChunk {
  choices?: { delta?: { content?: string | null } }[];
  error?: { message: string };
}

/** Text deltas of a chat completion stream; an `error` event becomes an exception. */
export async function* readDeltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  for await (const data of readSse(body)) {
    const chunk = JSON.parse(data) as ChatChunk;
    if (chunk.error) throw new Error(chunk.error.message);
    const text = chunk.choices?.[0]?.delta?.content;
    if (text) yield text;
  }
}
