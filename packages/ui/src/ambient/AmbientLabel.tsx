import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

export interface AmbientLabelProps {
  children: ReactNode;
  className?: string;
}

/** Small tracked label for secondary ambient metadata. */
export function AmbientLabel({ children, className }: AmbientLabelProps) {
  return (
    <span
      className={cn(
        'font-display text-ambient-tertiary text-[length:var(--type-label)] font-normal tracking-[0.28em] uppercase',
        className,
      )}
    >
      {children}
    </span>
  );
}
