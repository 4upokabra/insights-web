'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HourlyStat } from '@/shared/api/types';
import { formatNumber } from '@/shared/lib/utils';

const hourFormat = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

export default function ViewsChart({ series }: { series: HourlyStat[] }) {
  const data = series.map((point) => ({
    ...point,
    label: hourFormat.format(new Date(point.hour)),
  }));
  return (
    <div className="h-72 w-full" data-testid="views-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" minTickGap={40} tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={formatNumber} width={60} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => formatNumber(Number(value))} />
          <Area
            type="monotone"
            dataKey="views"
            name="Просмотры"
            stroke="#00798c"
            fill="#00798c"
            fillOpacity={0.15}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="clicks"
            name="Клики"
            stroke="#d1495b"
            fill="#d1495b"
            fillOpacity={0.15}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
