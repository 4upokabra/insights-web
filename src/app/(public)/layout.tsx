import Link from 'next/link';
import type { ReactNode } from 'react';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b">
        <nav className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 text-sm">
          <Link href="/" className="font-semibold">
            Insights
          </Link>
          <Link href="/reports" className="text-muted-foreground hover:text-foreground">
            Отчёты
          </Link>
          <Link href="/dashboard" className="ml-auto text-muted-foreground hover:text-foreground">
            Войти в дашборд
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
