import { describe, expect, it } from 'vitest';
import { readDeltas, readSse } from '@/features/chat/lib/sse';

function streamOf(parts: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const part of parts) controller.enqueue(encoder.encode(part));
      controller.close();
    },
  });
}

const collect = async (gen: AsyncGenerator<string>) => {
  const out: string[] = [];
  for await (const item of gen) out.push(item);
  return out;
};

describe('SSE reader', () => {
  it('handles lines split across network chunks', async () => {
    const body = streamOf(['data: {"a"', ':1}\n\nda', 'ta: {"b":2}\r\n\n', 'data: [DONE]\n\n']);
    expect(await collect(readSse(body))).toEqual(['{"a":1}', '{"b":2}']);
  });

  it('stops at [DONE] and ignores comments and other fields', async () => {
    const body = streamOf([': ping\n', 'event: x\n', 'data: 1\n', 'data: [DONE]\n', 'data: 2\n']);
    expect(await collect(readSse(body))).toEqual(['1']);
  });

  it('extracts text deltas and turns error events into exceptions', async () => {
    const delta = (text: string) =>
      `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`;
    expect(await collect(readDeltas(streamOf([delta('При'), delta('вет')])))).toEqual([
      'При',
      'вет',
    ]);

    const failing = streamOf([delta('a'), 'data: {"error":{"message":"upstream died"}}\n\n']);
    await expect(collect(readDeltas(failing))).rejects.toThrow('upstream died');
  });
});
