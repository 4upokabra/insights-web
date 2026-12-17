'use client';

import { useReportWebVitals } from 'next/web-vitals';

/** Field Core Web Vitals (LCP, CLS, INP, ...) from real visits go to /api/vitals. */
export function WebVitals() {
  useReportWebVitals((metric) => {
    const body = JSON.stringify({
      name: metric.name,
      value: Math.round(metric.value * 100) / 100,
      rating: metric.rating,
      path: window.location.pathname,
    });
    if (!navigator.sendBeacon?.('/api/vitals', body)) {
      void fetch('/api/vitals', { method: 'POST', body, keepalive: true });
    }
  });
  return null;
}
