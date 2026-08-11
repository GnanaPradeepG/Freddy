import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

import { DisplayText } from './DisplayText.js';

export interface StatBlockProps {
  value: ReactNode;
  label: string;
  className?: string;
}

/** Large visual number with a readable caption — for today summaries. */
export function StatBlock({ value, label, className }: StatBlockProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <DisplayText as="span" family="data" size="title" tone="primary">
        {value}
      </DisplayText>
      <DisplayText as="span" size="quiet" tone="secondary">
        {label}
      </DisplayText>
    </div>
  );
}
