import { cn } from '../lib/utils.js';

export interface BreathingPresenceProps {
  className?: string;
  label?: string;
}

/**
 * Soft breathing orb for the focus region.
 * Presence without content — space for future conversation.
 */
export function BreathingPresence({
  className,
  label = 'Focus space',
}: BreathingPresenceProps) {
  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center',
        className,
      )}
      aria-label={label}
      role="presentation"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute size-[min(42vw,280px)] rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--glow-breath) 0%, transparent 68%)',
          animation: 'ambient-breathe 8s var(--ease-ambient) infinite',
        }}
      />
    </div>
  );
}
