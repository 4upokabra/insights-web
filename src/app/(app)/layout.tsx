import Link from 'next/link';
import type { ReactNode } from 'react';
import { Providers } from './providers';
import { UserMenu } from './user-menu';

const NAV = [
  { href: '/dashboard', label: 'Дашборд' },
  { href: '/reports', label: 'Отчёты' },
  { href: '/chat', label: 'Чат' },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <header className="border-b">
        <nav className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 text-sm">
          <Link href="/" className="font-semibold">
            Insights
          </Link>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <UserMenu />
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </Providers>
  );
}
