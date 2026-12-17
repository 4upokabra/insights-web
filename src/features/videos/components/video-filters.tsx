'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Input } from '@/shared/ui/input';
import { Select } from '@/shared/ui/select';
import { PAGE_SIZES, type VideoQuery } from '../lib/query';

const formSchema = z.object({
  q: z
    .string()
    .trim()
    .max(64, 'Не длиннее 64 символов')
    .regex(/^[\w-]*$/, 'Только буквы, цифры, _ и -'),
  minViews: z.coerce
    .number({ invalid_type_error: 'Нужно число' })
    .int('Целое число')
    .min(0, 'Не меньше 0'),
});

type FieldErrors = Partial<Record<'q' | 'minViews', string>>;

interface Props {
  query: VideoQuery;
  onChange: (patch: Partial<VideoQuery>) => void;
  /** Delay before text filters are applied, ms. */
  debounceMs?: number;
}

/**
 * Text fields are debounced: a request per keystroke would load the backend
 * for nothing. Selects apply at once.
 */
export function VideoFilters({ query, onChange, debounceMs = 300 }: Props) {
  const [q, setQ] = useState(query.q);
  const [minViews, setMinViews] = useState(String(query.minViews));
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      const parsed = formSchema.safeParse({ q, minViews: minViews === '' ? 0 : minViews });
      if (!parsed.success) {
        const flat = parsed.error.flatten().fieldErrors;
        setErrors({ q: flat.q?.[0], minViews: flat.minViews?.[0] });
        return;
      }
      setErrors({});
      if (parsed.data.q !== query.q || parsed.data.minViews !== query.minViews) {
        onChange({ q: parsed.data.q, minViews: parsed.data.minViews });
      }
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [q, minViews, debounceMs, onChange, query.q, query.minViews]);

  return (
    <div className="flex flex-wrap items-start gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">Видео</span>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Префикс video_id"
          aria-invalid={Boolean(errors.q)}
          className="w-56"
        />
        {errors.q && <span className="text-xs text-destructive">{errors.q}</span>}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">Просмотров от</span>
        <Input
          value={minViews}
          onChange={(e) => setMinViews(e.target.value)}
          inputMode="numeric"
          aria-invalid={Boolean(errors.minViews)}
          className="w-36"
        />
        {errors.minViews && <span className="text-xs text-destructive">{errors.minViews}</span>}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">Период</span>
        <Select
          value={query.hours}
          onChange={(e) => onChange({ hours: Number(e.target.value) })}
        >
          <option value={24}>24 часа</option>
          <option value={48}>48 часов</option>
          <option value={168}>7 дней</option>
        </Select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">Строк на странице</span>
        <Select value={query.size} onChange={(e) => onChange({ size: Number(e.target.value) })}>
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </Select>
      </label>
    </div>
  );
}
