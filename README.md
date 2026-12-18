# insights-web

[![CI](https://github.com/4upokabra/insights-web/actions/workflows/ci.yml/badge.svg)](https://github.com/4upokabra/insights-web/actions/workflows/ci.yml)

Веб-интерфейс к двум бэкендам:
- [event-ingest](https://github.com/4upokabra/event-ingest) (приём событий): дашборд статистики просмотров;
- [llm-gateway](https://github.com/4upokabra/llm-gateway) (шлюз к LLM): чат со стримингом ответа и вопросы по документам с цитатами.

**Стек:** Next.js 15 (App Router), React 19, TypeScript strict, TanStack Query / Table / Virtual, Tailwind + компоненты в стиле shadcn/ui, Zod, NextAuth (GitHub OAuth), Recharts, openapi-fetch, Vitest + Testing Library, Playwright, ESLint + Prettier, Lighthouse CI.

![Дашборд](docs/screenshots/dashboard.png)

| Страница видео (ISR, график грузится лениво) | Чат по документам с цитатами |
|---|---|
| ![Видео](docs/screenshots/video.png) | ![Чат](docs/screenshots/chat.png) |

## Как отрисовывается каждая страница

| Маршрут | Рендеринг | Почему так |
|---|---|---|
| `/`, `/login` | Статика (SSG) | Не зависят от данных. |
| `/reports` | **ISR**, `revalidate = 300` | Публичный отчёт за сутки: посетитель всегда получает готовый HTML, ClickHouse опрашивается раз в 5 минут в фоне. |
| `/dashboard` | **SSR** + клиентское продолжение | Server Component читает фильтры из URL и рендерит первую страницу таблицы. Дальше работает TanStack Query, и URL обновляется без похода на сервер. |
| `/videos/[id]` | **ISR**, `revalidate = 60` + стриминг | 20 самых популярных видео собираются при билде, остальные при первом заходе. Недельный график — async Server Component за `<Suspense>`: шапка с цифрами приходит сразу, график догружается. |
| `/chat` | Статика + клиентский компонент | Всё интерактивное: поток токенов, история в `localStorage`. |
| `/api/*` | Route Handlers (BFF) | Браузер не знает адресов бэкендов и ключа LLM. Ввод проверяется через Zod. |

Server Components загружают данные и рендерят разметку. Клиентские компоненты появляются только там, где нужна интерактивность: таблица с фильтрами, график, чат, меню пользователя. Публичные страницы не тянут JS сессии и React Query: провайдеры подключены только в закрытом разделе.

## Архитектура

```mermaid
flowchart LR
    B[Браузер] -->|RSC / HTML| N[Next.js]
    B -->|/api/videos, /api/chat, /api/ask| N
    N -->|middleware: NextAuth JWT| N
    N -->|openapi-fetch, data cache| EI[event-ingest<br/>/videos, /stats]
    N -->|SSE proxy + API key| GW[llm-gateway<br/>/v1/chat/completions, /v1/ask]
```

```
src/
  app/                 маршруты: (public) без сессии, (app) за авторизацией, api/ — BFF
  features/
    videos/            api.ts (server-only), lib/ (схема URL, mock), components/ (таблица, фильтры, график)
    chat/              lib/ (SSE-парсер, схемы), components/ (чат, сообщения с цитатами)
    auth/              server actions входа и выхода
  shared/
    api/               клиенты openapi-fetch + типы, сгенерированные из openapi/*.json
    ui/                UI-kit (Button, Input, Card, …)
```

- **Типы API** генерируются из OpenAPI-документов бэкендов (`openapi/*.json` → `npm run gen:api`, запускается в `postinstall`). Если в бэкенде переименуют поле, сломается `tsc`, а не прод. На этом этапе нашлась и исправлена ошибка в OpenAPI самого event-ingest: висячая ссылка `$ref`.
- **Состояние дашборда в URL**: фильтры, сортировка и страница переживают перезагрузку, ссылку можно отправить коллеге. Одна Zod-схема разбирает параметры на сервере, в `/api/videos` и в форме.
- **Авторизация**: middleware закрывает `/dashboard`, `/videos`, `/chat` и их API. Страницы редиректят на `/login`, API отвечает 401. Цель редиректа после входа проверяется (только пути этого сайта).

## Запуск

```bash
docker compose up --build        # http://localhost:3000, mock-данные, вход без GitHub
```

Разработка (Node 20+):

```bash
cp .env.example .env.local       # AUTH_SECRET=$(openssl rand -base64 32)
npm install
npm run dev
```

Без `INGEST_API_URL` и `GATEWAY_API_URL` приложение работает на встроенных детерминированных данных (5000 видео) с той же семантикой сортировки и фильтров, что у ClickHouse. Чтобы подключить настоящие бэкенды, поднимите event-ingest и llm-gateway и укажите их адреса в `.env.local`.

**Деплой на Vercel:** [![Deploy](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F4upokabra%2Finsights-web&env=AUTH_SECRET,AUTH_TEST_LOGIN). Для демо без бэкендов задайте `AUTH_TEST_LOGIN=1`, для входа через GitHub — `AUTH_GITHUB_ID` и `AUTH_GITHUB_SECRET`.

## Тесты и качество

| | |
|---|---|
| Vitest + Testing Library | 16 тестов: схема URL, mock-данные (сортировка с NULL), debounce и валидация фильтров, SSE-парсер (строки, разрезанные по чанкам; событие ошибки), рендер цитат |
| Playwright | 7 сценариев на production-сборке: редирект на вход и 401 у API, фильтр + сортировка + пагинация + перезагрузка, ленивый график, стриминг чата и история, ответ с цитатами |
| CI | ESLint, Prettier, `tsc --noEmit`, unit, `next build`, E2E, Lighthouse CI, сборка Docker-образа |

## Замеры

Все цифры взяты из GitHub Actions.

**Размер бандла.** Recharts — самая тяжёлая зависимость. В отдельном PR график переведён на `next/dynamic` с `ssr: false`: он загружается после гидратации, а на его месте стоит скелетон той же высоты, поэтому вёрстка не прыгает. Вывод `next build` до и после:

| Маршрут | До: размер / First Load JS | После: размер / First Load JS |
|---|---|---|
| `/videos/[id]` | 110 kB / **222 kB** | 1.6 kB / **114 kB** (−49%) |
| `/dashboard` | 37.6 kB / 156 kB | 23.7 kB / 156 kB |
| Общий для всех страниц | 102 kB | 103 kB |

**Lighthouse** (desktop, production-сборка, медиана 3 прогонов; CI падает, если performance или accessibility ниже 90):

| Страница | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` | 100 | 98 | 96 | 100 |
| `/reports` (ISR) | 100 | 98 | 96 | 100 |
| `/login` | 100 | 100 | 96 | 100 |

**Core Web Vitals с реальных визитов** (LCP, CLS, INP) собираются через `useReportWebVitals` и уходят в `/api/vitals` строкой JSON в лог.

**Мемоизация.** `useMemo` и `memo` нигде не расставлены «на всякий случай». Колонки таблицы объявлены на уровне модуля: TanStack Table нужна стабильная ссылка, а константа модуля стабильна и без хука. `useCallback` есть ровно один: у `onChange` фильтров, который входит в зависимости эффекта с debounce. Остальное стоит добавлять только после замера в React Profiler.

## Что бы улучшил дальше

- **Живое демо на Vercel.** Нужен аккаунт владельца, кнопка деплоя выше.
- **Ревалидация по событию.** `revalidateTag('videos')` из вебхука event-ingest вместо таймера: отчёт обновляется, когда данные действительно изменились.
- **Оптимистичные обновления и отмена** в чате с несколькими диалогами; хранить историю на сервере, а не в `localStorage`.
- **Тёмная тема.** Токены уже в CSS-переменных, нужен второй набор значений и переключатель.
- **Визуальные регрессионные тесты** (`toHaveScreenshot`) для таблицы и графика.
- **Turbopack для `next build`**, когда он станет стабильным для production: сравнить время сборки.
- Next 16 и Recharts 3: обновление мажорных версий отдельной задачей, с прогоном E2E и Lighthouse.

## К собесу

[docs/INTERVIEW.md](docs/INTERVIEW.md): SSR, CSR и ISR, Server Components и гидратация, мемоизация, управление состоянием, чем собирается Next.js и где здесь Vite.
