import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Message } from '@/features/chat/components/message';
import { mockAsk } from '@/features/chat/lib/mock';

describe('Message', () => {
  it('renders citations and marks the ones the answer used', () => {
    const { answer, citations } = mockAsk('отпуск');
    render(<Message message={{ id: '1', role: 'assistant', content: answer, citations }} />);

    const sources = within(screen.getByRole('list', { name: 'Источники' })).getAllByRole(
      'listitem',
    );
    expect(sources).toHaveLength(2);
    expect(sources[0]).toHaveTextContent('Ежегодный отпуск');
    expect(sources[0]).not.toHaveClass('opacity-60');
    expect(sources[1]).toHaveClass('opacity-60');
  });

  it('shows a placeholder while the first token has not arrived', () => {
    render(<Message message={{ id: '2', role: 'assistant', content: '' }} />);
    expect(screen.getByTestId('message-assistant')).toHaveTextContent('…');
  });
});
