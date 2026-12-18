'use client';

import dynamic from 'next/dynamic';
import type { HourlyStat } from '@/shared/api/types';
import { Skeleton } from '@/shared/ui/skeleton';

// Recharts is the heaviest dependency of the app. Loading it after hydration
// takes it out of the page's First Load JS (measured with the build output and
// @next/bundle-analyzer, see README). ssr: false: the chart needs the browser's
// layout anyway (ResponsiveContainer measures its parent).
const ViewsChart = dynamic(() => import('./views-chart'), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full" />,
});

export function ViewsChartLazy({ series }: { series: HourlyStat[] }) {
  return <ViewsChart series={series} />;
}
