import {
  ContextAggregator,
  createEmptyWorkspaceContext,
  createMockProviders,
  type ContextProvider,
} from '@jarvis/core';
import type { ListeningState, WorkspaceContext } from '@jarvis/shared';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const CLOCK_TICK_MS = 30_000;
const LISTENING_CYCLE_MS = 48_000;
const LISTENING_ACTIVE_MS = 4_000;

const WorkspaceContextReact = createContext<WorkspaceContext | null>(null);

export interface WorkspaceContextProviderProps {
  children: ReactNode;
  /** Inject providers (defaults to mocks). Swap for real adapters later. */
  providers?: ContextProvider[];
  /** Seed time for deterministic rendering. */
  initialDate?: Date;
  /** Disable placeholder listening cycle. */
  simulateListening?: boolean;
  /** Override refresh interval for the clock (ms). */
  tickMs?: number;
}

/**
 * Thin React binding over @jarvis/core ContextAggregator.
 * Owns no business logic — only subscribes and exposes WorkspaceContext.
 */
export function WorkspaceContextProvider({
  children,
  providers,
  initialDate,
  simulateListening = true,
  tickMs = CLOCK_TICK_MS,
}: WorkspaceContextProviderProps) {
  const providersRef = useRef(providers ?? createMockProviders());
  const aggregator = useMemo(() => {
    const options = {
      providers: providersRef.current,
      pollIntervalMs: tickMs,
      initialContext: createEmptyWorkspaceContext(initialDate ?? new Date()),
      ...(initialDate ? { now: () => initialDate } : {}),
    };

    return new ContextAggregator(options);
  }, [initialDate, tickMs]);

  const [listeningPulse, setListeningPulse] = useState<ListeningState>('idle');
  const [context, setContext] = useState<WorkspaceContext>(() => aggregator.getContext());

  useEffect(() => {
    const unsubscribe = aggregator.subscribe(setContext);
    void aggregator.start();

    return () => {
      unsubscribe();
      aggregator.stop();
    };
  }, [aggregator]);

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
    if (!simulateListening) {
      return;
    }

    void aggregator.refresh({ listeningState: listeningPulse });
  }, [aggregator, listeningPulse, simulateListening]);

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
