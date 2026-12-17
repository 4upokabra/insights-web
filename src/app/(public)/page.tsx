import Link from 'next/link';
import { Button } from '@/shared/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

const FEATURES = [
  {
    title: 'Дашборд видео',
    text: 'Таблица на тысячи строк: серверная пагинация, фильтры и виртуализация.',
  },
  { title: 'Отчёты', text: 'Статические страницы с ISR: пересобираются раз в 5 минут.' },
  { title: 'Чат с LLM', text: 'Стриминг ответа через SSE и ответы по документам с цитатами.' },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Статистика просмотров и LLM-ассистент</h1>
        <p className="max-w-2xl text-muted-foreground">
          Веб-интерфейс к event-ingest (приём событий) и llm-gateway (шлюз к LLM с RAG).
        </p>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/dashboard">Открыть дашборд</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/reports">Отчёт за сутки</Link>
          </Button>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription>{feature.text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>
    </div>
  );
}
