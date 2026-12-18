import type { Citation } from '@/shared/api/types';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  error?: boolean;
}

export function Message({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        data-testid={`message-${message.role}`}
        className={cn(
          'max-w-[80%] whitespace-pre-wrap rounded-lg px-4 py-2 text-sm',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted',
          message.error && 'border border-destructive text-destructive',
        )}
      >
        {message.content || <span className="animate-pulse">…</span>}
        {message.citations && message.citations.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2 border-t pt-2" aria-label="Источники">
            {message.citations.map((citation) => (
              <li
                key={citation.chunk_id}
                className={cn('text-xs', !citation.used && 'opacity-60')}
                data-testid="citation"
              >
                <Badge className={cn(citation.used && 'border-foreground text-foreground')}>
                  [{citation.n}]
                </Badge>{' '}
                <span className="font-medium">{citation.heading}</span>{' '}
                <span className="text-muted-foreground">· {citation.score.toFixed(2)}</span>
                <p className="mt-0.5 text-muted-foreground">{citation.snippet}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
