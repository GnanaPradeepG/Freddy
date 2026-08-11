import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

export type StatusTone = 'idle' | 'active' | 'muted';

export interface StatusItemProps {
  label: string;
  value?: ReactNode;
  tone?: StatusTone;
  className?: string;
}

const toneDotClass: Record<StatusTone, string> = {
  idle: 'bg-white/25',
  active: 'bg-[hsl(var(--primary))]/70',
  muted: 'bg-white/15',
};

/** Single glanceable status chip — distance-readable typography. */
export function StatusItem({ label, value, tone = 'idle', className }: StatusItemProps) {
  return (
    <div
      className={cn(
        'font-display text-ambient-tertiary flex items-center gap-2.5 text-[length:var(--type-label)] tracking-[0.16em] uppercase',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('inline-block size-1.5 rounded-full', toneDotClass[tone])}
      />
      <span>{label}</span>
      {value != null && value !== '' ? (
        <span className="text-ambient-primary font-data text-[length:var(--type-quiet)] tracking-normal normal-case">
          {value}
        </span>
      ) : null}
    </div>
  );
}
