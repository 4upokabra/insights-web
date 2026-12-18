'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { VideoPage, VideoSummary } from '@/shared/api/types';
import { cn, formatDuration, formatNumber } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { fetchVideos, videosKey } from '../lib/fetch';
import { SORTS, toSearchParams, type VideoQuery } from '../lib/query';
import { VideoFilters } from './video-filters';

const ROW_HEIGHT = 41;
const VIEWPORT_HEIGHT = 600;

// Defined once at module level: TanStack Table needs a stable `columns`
// reference, and a module constant is stable without useMemo.
const column = createColumnHelper<VideoSummary>();
const columns = [
  column.accessor('video_id', {
    header: 'Видео',
    enableSorting: false,
    cell: (info) => (
      <Link
        href={`/videos/${info.getValue()}`}
        prefetch={false} // 200 rows would mean 200 prefetches on scroll
        className="font-medium hover:underline"
        data-testid="video-id"
      >
        {info.getValue()}
      </Link>
    ),
  }),
  column.accessor('views', {
    header: 'Просмотры',
    cell: (info) => formatNumber(info.getValue()),
  }),
  column.accessor('clicks', { header: 'Клики', cell: (info) => formatNumber(info.getValue()) }),
  column.accessor('avg_rating', {
    header: 'Рейтинг',
    cell: (info) => info.getValue()?.toFixed(2) ?? '—',
  }),
  column.accessor('watch_seconds', {
    header: 'Время просмотра',
    cell: (info) => formatDuration(info.getValue()),
  }),
];

const isSort = (id: string): id is VideoQuery['sort'] => (SORTS as readonly string[]).includes(id);

interface Props {
  initialQuery: VideoQuery;
  /** First page, rendered on the server: no loading spinner on first paint. */
  initialData: VideoPage;
}

export function VideosTable({ initialQuery, initialData }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const queryClient = useQueryClient();

  const { data, isFetching, isError, error } = useQuery({
    queryKey: videosKey(query),
    queryFn: ({ signal }) => fetchVideos(query, signal),
    initialData: query === initialQuery ? initialData : undefined,
    // Keep showing the previous page while the next one loads: no table flicker.
    placeholderData: keepPreviousData,
  });

  // Stable for VideoFilters' effect; every filter change starts from page 1.
  const update = useCallback((patch: Partial<VideoQuery>) => {
    setQuery((prev) => ({ ...prev, page: 1, ...patch }));
  }, []);

  // URL mirrors the state without a server round trip (shallow update).
  useEffect(() => {
    const params = toSearchParams(query).toString();
    window.history.replaceState(null, '', params ? `?${params}` : window.location.pathname);
  }, [query]);

  // The next page is likely the next click: fetch it in the background.
  useEffect(() => {
    if (!data || query.page * query.size >= data.total) return;
    const next = { ...query, page: query.page + 1 };
    void queryClient.prefetchQuery({
      queryKey: videosKey(next),
      queryFn: ({ signal }) => fetchVideos(next, signal),
    });
  }, [data, query, queryClient]);

  const sorting: SortingState = [{ id: query.sort, desc: query.order === 'desc' }];
  const onSortingChange = (updater: Updater<SortingState>) => {
    const [next] = typeof updater === 'function' ? updater(sorting) : updater;
    if (next && isSort(next.id)) update({ sort: next.id, order: next.desc ? 'desc' : 'asc' });
  };

  const page = data ?? initialData;
  const table = useReactTable({
    data: page.items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true, // sorting and pagination happen in ClickHouse
    manualPagination: true,
    rowCount: page.total,
    state: { sorting },
    onSortingChange,
    sortDescFirst: true,
  });
  const rows = table.getRowModel().rows;

  // Only rows in view are in the DOM: 200 rows x 5 cells would otherwise be
  // 1000 cells to render and lay out on every page change.
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    // Lets the server render the first screen of rows (there is no scroll element there).
    initialRect: { width: 1000, height: VIEWPORT_HEIGHT },
  });
  const items = virtualizer.getVirtualItems();
  const padTop = items[0]?.start ?? 0;
  const padBottom = virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [query]);

  const pages = Math.max(1, Math.ceil(page.total / query.size));

  return (
    <div className="flex flex-col gap-4">
      <VideoFilters query={query} onChange={update} />

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Найдено: <span data-testid="total">{formatNumber(page.total)}</span>
        </span>
        {isFetching && <span aria-live="polite">Обновляю…</span>}
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}

      <div
        ref={scrollRef}
        className="overflow-auto rounded-lg border"
        style={{ height: VIEWPORT_HEIGHT }}
      >
        <table className={cn('w-full text-sm', isFetching && 'opacity-60')}>
          <thead className="sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_hsl(var(--border))]">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const Icon =
                    sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
                  return (
                    <th key={header.id} className="h-10 px-3 text-left font-medium">
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-foreground"
                          aria-sort={
                            sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : 'none'
                          }
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {padTop > 0 && (
              <tr aria-hidden>
                <td style={{ height: padTop }} colSpan={columns.length} />
              </tr>
            )}
            {items.map((item) => {
              const row = rows[item.index];
              if (!row) return null;
              return (
                <tr key={row.id} className="border-t" style={{ height: ROW_HEIGHT }}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 tabular-nums">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
            {padBottom > 0 && (
              <tr aria-hidden>
                <td style={{ height: padBottom }} colSpan={columns.length} />
              </tr>
            )}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="p-6 text-center text-muted-foreground">
                  Ничего не найдено
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-end gap-3 text-sm">
        <span data-testid="page-info">
          Страница {query.page} из {formatNumber(pages)}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={query.page <= 1}
          onClick={() => setQuery((prev) => ({ ...prev, page: prev.page - 1 }))}
        >
          Назад
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={query.page >= pages}
          onClick={() => setQuery((prev) => ({ ...prev, page: prev.page + 1 }))}
        >
          Вперёд
        </Button>
      </div>
    </div>
  );
}
