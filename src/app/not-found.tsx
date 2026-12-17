import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Не найдено</h1>
      <p className="text-muted-foreground">Такой страницы или видео нет.</p>
      <Link href="/dashboard" className="underline">
        К дашборду
      </Link>
    </main>
  );
}
