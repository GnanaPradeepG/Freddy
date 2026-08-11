import { listeningLabel } from '../ambient-state/placeholders.js';
import { useAmbientState } from '../ambient-state/AmbientStateProvider.js';
import type { ListeningState } from '../ambient-state/types.js';
import { cn } from '../lib/utils.js';

import type { StatusTone } from './StatusItem.js';

export interface ListeningIndicatorProps {
  /** Controlled listening state from WorkspaceContext. */
  state?: ListeningState;
  /** Override listening label. */
  label?: string;
  className?: string;
  testId?: string;
}

function toneForListening(listening: ListeningState): StatusTone {
  switch (listening) {
    case 'listening':
    case 'hearing':
    case 'thinking':
    case 'processing':
    case 'responding':
      return 'active';
    case 'idle':
      return 'idle';
  }
}

/** Glanceable listening state with a subtle pulse when active. */
export function ListeningIndicator({
  state,
  label,
  className,
  testId,
}: ListeningIndicatorProps) {
  const ambient = useAmbientState();
  const listening = state ?? ambient.listening;
  const displayLabel = label ?? listeningLabel(listening);
  const tone = toneForListening(listening);
  const isActive = listening !== 'idle';

  return (
    <div
      className={cn(
        'font-display text-ambient-tertiary flex items-center gap-2 text-[0.7rem] tracking-[0.18em] uppercase',
        className,
      )}
      data-testid={testId}
    >
      <span className="relative inline-flex size-1.5 items-center justify-center">
        {isActive ? (
          <span
            aria-hidden
            className="absolute inline-flex size-full animate-ping rounded-full bg-[hsl(var(--primary))]/40"
          />
        ) : null}
        <span
          aria-hidden
          className={cn(
            'relative inline-block size-1.5 rounded-full',
            tone === 'active' ? 'bg-[hsl(var(--primary))]/70' : 'bg-white/25',
          )}
        />
      </span>
      <span>Listening</span>
      <span className="text-ambient-secondary font-data tracking-normal normal-case">
        {displayLabel}
      </span>
    </div>
  );
}

export { toneForListening as listeningToneForState };
