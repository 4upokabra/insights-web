'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { AskResponse } from '@/shared/api/types';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { readDeltas } from '../lib/sse';
import { inputSchema } from '../lib/schema';
import { Message, type ChatMessage } from './message';

type Mode = 'chat' | 'docs';

const STORAGE_KEY = 'insights.chat.v1';
const HISTORY_SENT = 20; // the model sees the last 20 messages, not the whole history

const newId = () => crypto.randomUUID();

export function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('chat');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // History survives reloads; localStorage only exists in the browser, hence the effect.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved) as ChatMessage[]);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!pending) localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, pending]);

  const patchMessage = (id: string, patch: (m: ChatMessage) => Partial<ChatMessage>) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)));

  async function streamChat(history: ChatMessage[], replyId: string, signal: AbortSignal) {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: history.slice(-HISTORY_SENT).map(({ role, content }) => ({ role, content })),
      }),
      signal,
    });
    if (!response.ok || !response.body) throw new Error(`Ошибка сервера: HTTP ${response.status}`);
    for await (const delta of readDeltas(response.body)) {
      patchMessage(replyId, (m) => ({ content: m.content + delta }));
    }
  }

  async function askDocs(question: string, replyId: string, signal: AbortSignal) {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal,
    });
    if (!response.ok) throw new Error(`Ошибка сервера: HTTP ${response.status}`);
    const data = (await response.json()) as AskResponse;
    patchMessage(replyId, () => ({ content: data.answer, citations: data.citations }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = inputSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Некорректный ввод');
      return;
    }
    setError(null);
    setInput('');

    const question: ChatMessage = { id: newId(), role: 'user', content: parsed.data };
    const reply: ChatMessage = { id: newId(), role: 'assistant', content: '' };
    const history = [...messages, question];
    setMessages([...history, reply]);
    setPending(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (mode === 'chat') await streamChat(history, reply.id, controller.signal);
      else await askDocs(parsed.data, reply.id, controller.signal);
    } catch (err) {
      if (!controller.signal.aborted) {
        const text = err instanceof Error ? err.message : 'Неизвестная ошибка';
        patchMessage(reply.id, (m) => ({ content: m.content || text, error: true }));
      }
    } finally {
      setPending(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col gap-4">
      <div className="flex items-center gap-2" role="tablist" aria-label="Режим">
        {(
          [
            ['chat', 'Чат'],
            ['docs', 'По документам'],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            role="tab"
            aria-selected={mode === value}
            variant={mode === value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode(value)}
          >
            {label}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          disabled={pending || messages.length === 0}
          onClick={() => setMessages([])}
        >
          Очистить историю
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto rounded-lg border p-4" aria-live="polite">
        <div className="flex flex-col gap-3">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {mode === 'chat'
                ? 'Спросите что-нибудь: ответ придёт потоком от llm-gateway.'
                : 'Вопрос по загруженным документам: ответ придёт со ссылками на источники.'}
            </p>
          )}
          {messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-1">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            rows={2}
            placeholder={mode === 'chat' ? 'Сообщение…' : 'Вопрос по документам…'}
            aria-label="Сообщение"
            aria-invalid={Boolean(error)}
            className={cn(
              'flex-1 resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
            )}
          />
          {pending ? (
            <Button type="button" variant="outline" onClick={() => abortRef.current?.abort()}>
              Стоп
            </Button>
          ) : (
            <Button type="submit">Отправить</Button>
          )}
        </div>
        {error && (
          <span role="alert" className="text-xs text-destructive">
            {error}
          </span>
        )}
      </form>
    </div>
  );
}
