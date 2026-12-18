import type { AskResponse } from '@/shared/api/types';

/** Stand-ins for llm-gateway when GATEWAY_API_URL is not set (demo, E2E). */

const encoder = new TextEncoder();

export function mockChatStream(question: string): ReadableStream<Uint8Array> {
  const answer =
    `Это демо-ответ без подключённого LLM-шлюза. Вы спросили: «${question.slice(0, 200)}». ` +
    'Задайте GATEWAY_API_URL, и ответ придёт от настоящей модели через llm-gateway.';
  const words = answer.match(/\S+\s*/g) ?? [];
  let index = 0;
  return new ReadableStream({
    async pull(controller) {
      if (index >= words.length) {
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 15));
      const chunk = { choices: [{ index: 0, delta: { content: words[index] } }] };
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
      index += 1;
    },
  });
}

export function mockAsk(question: string): AskResponse {
  return {
    answer: `Ежегодный отпуск составляет 28 календарных дней [1]. (Демо-ответ на «${question.slice(0, 100)}».)`,
    provider: 'demo',
    model: 'demo',
    citations: [
      {
        n: 1,
        chunk_id: 1,
        document: 'Отпуска и отсутствие',
        heading: 'Отпуска и отсутствие > Ежегодный отпуск',
        score: 0.91,
        snippet: 'Каждому сотруднику положено 28 календарных дней оплачиваемого отпуска в год.',
        used: true,
      },
      {
        n: 2,
        chunk_id: 2,
        document: 'Отпуска и отсутствие',
        heading: 'Отпуска и отсутствие > Перенос неиспользованных дней',
        score: 0.74,
        snippet: 'Неиспользованные дни переносятся на следующий год, но не более 10 дней.',
        used: false,
      },
    ],
  };
}
