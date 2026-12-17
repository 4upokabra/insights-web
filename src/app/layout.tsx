import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { WebVitals } from './web-vitals';

export const metadata: Metadata = {
  title: { default: 'Insights', template: '%s · Insights' },
  description: 'Статистика просмотров видео и чат с LLM-шлюзом',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen font-sans">
        {children}
        <WebVitals />
      </body>
    </html>
  );
}
