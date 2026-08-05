import {
  ContextAggregator,
  createDefaultProviderRegistry,
  createEmptyWorkspaceContext,
  createProviderRegistry,
  type Provider,
  type ProviderRegistry,
} from '@jarvis/core';
import type { ListeningState, ProviderHealth, WorkspaceContext } from '@jarvis/shared';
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

export interface WorkspaceRuntime {
  context: WorkspaceContext;
  aggregator: ContextAggregator;
  registry: ProviderRegistry;
  providers: readonly Provider[];
  providerHealth: readonly ProviderHealth[];
  lastRefreshedAt: Date | null;
  refresh: (listeningState?: ListeningState) => Promise<void>;
  /** Disable the automatic listening pulse (e.g. when Dev Console takes over). */
  setSimulateListening: (enabled: boolean) => void;
  simulateListening: boolean;
}

const WorkspaceRuntimeReact = createContext<WorkspaceRuntime | null>(null);

export interface WorkspaceContextProviderProps {
  children: ReactNode;
  /**
   * Inject a provider registry (preferred).
   * Defaults to Google Calendar skeleton + mock adapters.
   */
  registry?: ProviderRegistry;
  /**
   * Convenience seed list when `registry` is omitted.
   * @deprecated Prefer `registry`.
   */
  providers?: Provider[];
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
  registry,
  providers,
  initialDate,
  simulateListening: simulateListeningProp = true,
  tickMs = CLOCK_TICK_MS,
}: WorkspaceContextProviderProps) {
  const registryRef = useRef(
    registry ??
      (providers ? createProviderRegistry(providers) : createDefaultProviderRegistry()),
  );
  const aggregator = useMemo(() => {
    const options = {
      registry: registryRef.current,
      pollIntervalMs: tickMs,
      initialContext: createEmptyWorkspaceContext(initialDate ?? new Date()),
      ...(initialDate ? { now: () => initialDate } : {}),
    };

    return new ContextAggregator(options);
  }, [initialDate, tickMs]);
  const [listeningPulse, setListeningPulse] = useState<ListeningState>('idle');
  const [simulateListening, setSimulateListening] = useState(simulateListeningProp);
  const [context, setContext] = useState<WorkspaceContext>(() => aggregator.getContext());
  const [providerHealth, setProviderHealth] = useState<readonly ProviderHealth[]>(() =>
    aggregator.getProviderHealth(),
  );
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(() =>
    aggregator.getLastRefreshedAt(),
  );

  useEffect(() => {
    setSimulateListening(simulateListeningProp);
  }, [simulateListeningProp]);

  useEffect(() => {
    const unsubscribeContext = aggregator.subscribe((next) => {
      setContext(next);
      setLastRefreshedAt(aggregator.getLastRefreshedAt());
    });
    const unsubscribeHealth = aggregator.subscribeHealth(setProviderHealth);
    void aggregator.start();

    return () => {
      unsubscribeContext();
      unsubscribeHealth();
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

  const runtime = useMemo<WorkspaceRuntime>(
    () => ({
      context,
      aggregator,
      registry: aggregator.getRegistry(),
      providers: aggregator.getProviders(),
      providerHealth,
      lastRefreshedAt,
      refresh: async (listeningState?: ListeningState) => {
        await aggregator.refresh(
          listeningState !== undefined ? { listeningState } : {},
        );
      },
      setSimulateListening,
      simulateListening,
    }),
    [
      aggregator,
      context,
      lastRefreshedAt,
      providerHealth,
      simulateListening,
    ],
  );

  return (
    <WorkspaceRuntimeReact.Provider value={runtime}>
      <WorkspaceContextReact.Provider value={context}>{children}</WorkspaceContextReact.Provider>
    </WorkspaceRuntimeReact.Provider>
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

/**
 * Full runtime handle for diagnostics (Dev Console).
 * Production UI should prefer `useWorkspaceContext` only.
 */
export function useWorkspaceRuntime(): WorkspaceRuntime {
  const runtime = useContext(WorkspaceRuntimeReact);

  if (runtime === null) {
    throw new Error(
      'useWorkspaceRuntime must be used within a WorkspaceContextProvider',
    );
  }

  return runtime;
}
