import type { ReactNode } from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/utils.js';

const ambientSurfaceVariants = cva('h-full w-full min-w-0 @container/widget', {
  variants: {
    variant: {
      bare: 'bg-transparent',
      quiet: 'bg-[var(--surface-quiet)]',
      soft: 'bg-[var(--surface-soft)]',
    },
    padding: {
      none: 'p-0',
      region: 'px-[length:var(--spacing-region-x)] py-[length:var(--spacing-region-y)]',
      compact: 'px-4 py-3',
    },
    align: {
      start: 'flex flex-col items-start justify-center',
      center: 'flex flex-col items-center justify-center text-center',
      end: 'flex flex-col items-end justify-center',
      stretch: 'flex flex-col justify-center',
    },
  },
  defaultVariants: {
    variant: 'bare',
    padding: 'region',
    align: 'start',
  },
});

export interface AmbientSurfaceProps extends VariantProps<typeof ambientSurfaceVariants> {
  children: ReactNode;
  className?: string;
  testId?: string;
}

/**
 * Content region for ambient UI.
 * No heavy borders, no cards — surfaces should almost disappear.
 */
export function AmbientSurface({
  children,
  className,
  variant,
  padding,
  align,
  testId,
}: AmbientSurfaceProps) {
  return (
    <div
      className={cn(ambientSurfaceVariants({ variant, padding, align }), className)}
      data-testid={testId}
      style={{ containerType: 'size' }}
    >
      {children}
    </div>
  );
}
