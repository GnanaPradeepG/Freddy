import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

import { AmbientLabel } from './AmbientLabel.js';
import { DisplayText } from './DisplayText.js';

export type AmbientClusterValueSize = 'display' | 'title' | 'body' | 'quiet';

export interface AmbientClusterProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  align?: 'start' | 'center' | 'end';
  emphasis?: 'normal' | 'highlight';
  /** Value typography — use quiet/body for secondary status, title for glanceable content. */
  valueSize?: AmbientClusterValueSize;
  className?: string;
  testId?: string;
}

/**
 * Distance-first information cluster — large label + value for glanceable status.
 */
export function AmbientCluster({
  label,
  value,
  detail,
  align = 'start',
  emphasis = 'normal',
  valueSize = 'title',
  className,
  testId,
}: AmbientClusterProps) {
  const alignClass =
    align === 'center'
      ? 'items-center text-center'
      : align === 'end'
        ? 'items-end text-right'
        : 'items-start text-left';

  return (
    <div
      className={cn('flex min-w-0 flex-col gap-2', alignClass, className)}
      data-testid={testId}
    >
      <AmbientLabel>{label}</AmbientLabel>
      <DisplayText
        as="div"
        className={cn(
          'max-w-full text-pretty break-words',
          emphasis === 'highlight' && 'text-ambient-primary',
        )}
        size={valueSize}
        tone={emphasis === 'highlight' ? 'primary' : 'secondary'}
      >
        {value}
      </DisplayText>
      {detail != null && detail !== '' ? (
        <DisplayText as="div" className="max-w-full text-pretty" size="body" tone="secondary">
          {detail}
        </DisplayText>
      ) : null}
    </div>
  );
}
