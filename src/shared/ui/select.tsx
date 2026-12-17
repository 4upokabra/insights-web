import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/utils';

/** Native select: accessible and tiny; Radix Select is not needed for a page-size picker. */
export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-9 rounded-md border border-input bg-transparent px-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
        className,
      )}
      {...props}
    />
  );
}
