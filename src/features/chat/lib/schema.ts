import { z } from 'zod';

export const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().max(8000),
});

/** What the browser may send to /api/chat: the server adds the system prompt and the key. */
export const chatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(40),
});

export const askRequestSchema = z.object({
  question: z.string().trim().min(3, 'Слишком короткий вопрос').max(2000),
});

export const inputSchema = z
  .string()
  .trim()
  .min(1, 'Введите сообщение')
  .max(2000, 'Не длиннее 2000 символов');

export type ChatRequest = z.infer<typeof chatRequestSchema>;
