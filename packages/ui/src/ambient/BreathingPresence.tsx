import { useAmbientState } from '../ambient-state/AmbientStateProvider.js';
import { cn } from '../lib/utils.js';

export interface BreathingPresenceProps {
  className?: string;
  label?: string;
}

/**
 * Soft breathing orb for the focus region.
 * Presence without content — space for future conversation.
 * Responds to ambient animation intensity and listening state.
 */
export function BreathingPresence({
  className,
  label = 'Focus space',
}: BreathingPresenceProps) {
  const { listening, animationIntensity } = useAmbientState();
  const isListening = listening !== 'idle';
  const breatheDuration =
    animationIntensity === 'minimal'
      ? '12s'
      : animationIntensity === 'subtle'
        ? '10s'
        : animationIntensity === 'elevated'
          ? '6s'
          : '8s';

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
        className={cn(
          'pointer-events-none absolute rounded-full transition-all duration-700 ease-out',
          isListening ? 'size-[min(48vw,320px)]' : 'size-[min(42vw,280px)]',
        )}
        style={{
          background:
            'radial-gradient(circle, var(--glow-breath) 0%, transparent 68%)',
          animation: `ambient-breathe ${breatheDuration} var(--ease-ambient) infinite`,
          opacity: isListening ? 1 : undefined,
        }}
      />
      {isListening ? (
        <div
          aria-hidden
          className="pointer-events-none absolute size-[min(52vw,340px)] rounded-full"
          style={{
            background:
              'radial-gradient(circle, hsl(var(--primary) / 0.06) 0%, transparent 70%)',
            animation: 'ambient-breathe 4s var(--ease-ambient) infinite',
          }}
        />
      ) : null}
    </div>
  );
}
