import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { cn } from '../lib/utils.js';
import { resolveAmbientState } from './resolveAmbientState.js';
import { ambientThemeToCssVars } from './themeTokens.js';
import type {
  AmbientStateContextValue,
  AmbientStateOverrides,
  ListeningState,
} from './types.js';

const PERIOD_CHECK_MS = 30_000;
const TRANSITION_MS = 800;

/** Placeholder listening pulse — simulates presence without voice integration. */
const LISTENING_CYCLE_MS = 48_000;
const LISTENING_ACTIVE_MS = 4_000;

const AmbientStateContext = createContext<AmbientStateContextValue | null>(null);

export interface AmbientStateProviderProps {
  children: ReactNode;
  className?: string;
  /** Optional display name appended to the greeting. */
  name?: string;
  /** Override resolved state (tests, demos). */
  overrides?: AmbientStateOverrides;
  /** Seed time for deterministic rendering. */
  initialDate?: Date;
  /**
   * Controlled clock from the Unified Context Layer.
   * When set, ambient presentation follows this instant (no internal tick).
   */
  date?: Date;
  /** Disable placeholder listening cycle. */
  simulateListening?: boolean;
}

/**
 * Central ambient state provider.
 * Drives greeting, period, theme, listening, status, and animation intensity.
 */
export function AmbientStateProvider({
  children,
  className,
  name,
  overrides,
  initialDate,
  date,
  simulateListening = true,
}: AmbientStateProviderProps) {
  const [now, setNow] = useState(() => date ?? initialDate ?? new Date());
  const [listeningPulse, setListeningPulse] = useState<ListeningState>('idle');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const previousPeriod = useRef<string | null>(null);

  useEffect(() => {
    if (date) {
      setNow(date);
      return;
    }

    if (initialDate) {
      return;
    }

    const id = window.setInterval(() => {
      setNow(new Date());
    }, PERIOD_CHECK_MS);

    return () => {
      window.clearInterval(id);
    };
  }, [date, initialDate]);

  useEffect(() => {
    if (!simulateListening) {
      return;
    }

    let activeTimeout: number | undefined;
    let cycleTimeout: number | undefined;

    const scheduleCycle = () => {
      cycleTimeout = window.setTimeout(() => {
        setListeningPulse('listening');

        activeTimeout = window.setTimeout(() => {
          setListeningPulse('processing');

          window.setTimeout(() => {
            setListeningPulse('idle');
            scheduleCycle();
          }, 800);
        }, LISTENING_ACTIVE_MS);
      }, LISTENING_CYCLE_MS);
    };

    scheduleCycle();

    return () => {
      if (cycleTimeout !== undefined) {
        window.clearTimeout(cycleTimeout);
      }

      if (activeTimeout !== undefined) {
        window.clearTimeout(activeTimeout);
      }
    };
  }, [simulateListening]);

  const resolvedListening =
    overrides?.listening ?? (simulateListening ? listeningPulse : 'idle');

  const state = useMemo(() => {
    const input: Parameters<typeof resolveAmbientState>[0] = {
      date: now,
      listening: resolvedListening,
    };

    if (overrides !== undefined) {
      input.overrides = overrides;
    }

    if (name !== undefined) {
      input.name = name;
    }

    return resolveAmbientState(input);
  }, [now, resolvedListening, overrides, name]);

  useEffect(() => {
    if (previousPeriod.current !== null && previousPeriod.current !== state.period) {
      setIsTransitioning(true);
      previousPeriod.current = state.period;

      const timeout = window.setTimeout(() => {
        setIsTransitioning(false);
      }, TRANSITION_MS);

      return () => {
        window.clearTimeout(timeout);
      };
    }

    previousPeriod.current = state.period;
  }, [state.period]);

  const cssVars = useMemo(
    () => ambientThemeToCssVars(state.theme, state.animationIntensity),
    [state.theme, state.animationIntensity],
  );

  const value = useMemo<AmbientStateContextValue>(
    () => ({
      ...state,
      cssVars,
      isTransitioning,
    }),
    [state, cssVars, isTransitioning],
  );

  return (
    <AmbientStateContext.Provider value={value}>
      <div
        className={cn('ambient-state-root h-full w-full', className)}
        data-ambient-period={state.period}
        data-ambient-theme={state.theme}
        data-ambient-transitioning={isTransitioning ? 'true' : undefined}
        data-ambient-listening={state.listening}
        style={cssVars}
      >
        {children}
      </div>
    </AmbientStateContext.Provider>
  );
}

const FALLBACK_STATE: AmbientStateContextValue = {
  ...resolveAmbientState({ date: new Date() }),
  cssVars: ambientThemeToCssVars('afternoon', 'normal'),
  isTransitioning: false,
};

/** Read ambient state from the nearest provider. */
export function useAmbientState(): AmbientStateContextValue {
  const context = useContext(AmbientStateContext);
  return context ?? FALLBACK_STATE;
}
