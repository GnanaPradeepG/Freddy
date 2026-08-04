import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { ListeningState, WorkspaceContext } from '@jarvis/shared';

import { ContextAggregator } from './ContextAggregator.js';
import { createMockProviders } from './providers/mock/index.js';
import type { ContextProviders } from './providers/types.js';

const CLOCK_TICK_MS = 30_000;
const LISTENING_CYCLE_MS = 48_000;
const LISTENING_ACTIVE_MS = 4_000;

const WorkspaceContextReact = createContext<WorkspaceContext | null>(null);

export interface WorkspaceContextProviderProps {
  children: ReactNode;
  /** Inject providers (defaults to mocks). Swap for real adapters later. */
  providers?: ContextProviders;
  /** Seed time for deterministic rendering. */
  initialDate?: Date;
  /** Disable placeholder listening cycle. */
  simulateListening?: boolean;
  /** Override refresh interval for the clock (ms). */
  tickMs?: number;
}

function createFallbackContext(now: Date): WorkspaceContext {
  return {
    now,
    currentTime: now.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }),
    currentDate: now.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }),
    weather: { temperature: '—', condition: 'Unknown' },
    upcomingEvents: [],
    reminders: [],
    internetStatus: 'offline',
    listeningState: 'idle',
  };
}

/**
 * Owns the Unified Context Layer on the client.
 * Aggregates providers into WorkspaceContext and refreshes on a calm interval.
 */
export function WorkspaceContextProvider({
  children,
  providers,
  initialDate,
  simulateListening = true,
  tickMs = CLOCK_TICK_MS,
}: WorkspaceContextProviderProps) {
  const providersRef = useRef(providers ?? createMockProviders());
  const aggregator = useMemo(
    () => new ContextAggregator(providersRef.current),
    [],
  );

  const [now, setNow] = useState(() => initialDate ?? new Date());
  const [listeningPulse, setListeningPulse] = useState<ListeningState>('idle');
  const [context, setContext] = useState<WorkspaceContext>(() =>
    createFallbackContext(initialDate ?? new Date()),
  );

  useEffect(() => {
    if (initialDate) {
      return;
    }

    const id = window.setInterval(() => {
      setNow(new Date());
    }, tickMs);

    return () => {
      window.clearInterval(id);
    };
  }, [initialDate, tickMs]);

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

  useEffect(() => {
    let cancelled = false;
    const listeningState = simulateListening ? listeningPulse : 'idle';

    void aggregator.aggregate({ now, listeningState }).then((next) => {
      if (!cancelled) {
        setContext(next);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [aggregator, now, listeningPulse, simulateListening]);

  return (
    <WorkspaceContextReact.Provider value={context}>{children}</WorkspaceContextReact.Provider>
  );
}

/** Read the aggregated WorkspaceContext. Widgets must use this — not providers. */
export function useWorkspaceContext(): WorkspaceContext {
  const context = useContext(WorkspaceContextReact);

  if (context === null) {
    throw new Error(
      'useWorkspaceContext must be used within a WorkspaceContextProvider',
    );
  }

  return context;
}
