import type { Metadata } from 'next';
import { Chat } from '@/features/chat/components/chat';

export const metadata: Metadata = { title: 'Чат' };

export default function ChatPage() {
  return <Chat />;
}
