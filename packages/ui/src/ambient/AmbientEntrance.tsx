import type { CSSProperties, ReactNode } from 'react';

import { cn } from '../lib/utils.js';

export interface AmbientEntranceProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in milliseconds. */
  delayMs?: number;
  /** Entrance duration in milliseconds. */
  durationMs?: number;
}

/** Soft fade + slide entrance for ambient surfaces. */
export function AmbientEntrance({
  children,
  className,
  delayMs = 0,
  durationMs,
}: AmbientEntranceProps) {
  const style = {
    '--ambient-delay': `${delayMs}ms`,
    '--ambient-duration': durationMs ? `${durationMs}ms` : 'var(--animation-entrance-duration)',
    animationName: 'ambient-enter',
    animationDuration: 'var(--ambient-duration)',
    animationTimingFunction: 'var(--ease-ambient)',
    animationDelay: 'var(--ambient-delay)',
    animationFillMode: 'both',
  } as CSSProperties;

  return (
    <div className={cn('h-full w-full', className)} style={style}>
      {children}
    </div>
  );
}
