import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

import { StatusItem, type StatusItemProps } from './StatusItem.js';

export interface StatusBarProps {
  items: StatusItemProps[];
  className?: string;
  children?: ReactNode;
  testId?: string;
}

/** Very subtle bottom status strip — glanceable, never dominant. */
export function StatusBar({ items, className, children, testId }: StatusBarProps) {
  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-between gap-[length:var(--spacing-status-gap)] px-[length:var(--spacing-region-x)]',
        className,
      )}
      data-testid={testId}
      role="status"
      aria-label="System status"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {items.map((item) => (
          <StatusItem key={item.label} {...item} />
        ))}
      </div>
      {children}
    </div>
  );
}
