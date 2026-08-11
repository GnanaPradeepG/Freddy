import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

import { AmbientLabel } from './AmbientLabel.js';
import { DisplayText } from './DisplayText.js';

export interface AmbientClusterProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  align?: 'start' | 'center' | 'end';
  emphasis?: 'normal' | 'highlight';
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
      className={cn('flex flex-col gap-2', alignClass, className)}
      data-testid={testId}
    >
      <AmbientLabel>{label}</AmbientLabel>
      <DisplayText
        as="div"
        {...(emphasis === 'highlight' ? { className: 'text-ambient-primary' } : {})}
        size="title"
        tone={emphasis === 'highlight' ? 'primary' : 'secondary'}
      >
        {value}
      </DisplayText>
      {detail != null && detail !== '' ? (
        <DisplayText as="div" size="body" tone="secondary">
          {detail}
        </DisplayText>
      ) : null}
    </div>
  );
}
