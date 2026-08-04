/** Operational status of a context provider. */
export type ProviderStatus = 'healthy' | 'degraded' | 'down' | 'unknown';

/** Whether the adapter is fixture-backed or live. */
export type ProviderMode = 'mock' | 'real';

/**
 * Runtime health snapshot for a single context provider.
 * Used by diagnostics surfaces — never drives layout decisions.
 */
export interface ProviderHealth {
  /** Stable provider id, e.g. "mock.calendar". */
  id: string;
  /** Human-readable label for diagnostics UI. */
  name: string;
  status: ProviderStatus;
  /** ISO timestamp of the last successful (or attempted) update. */
  lastUpdated: string | null;
  /** Last fetch latency in milliseconds. */
  latency: number | null;
  mode: ProviderMode;
  /** Optional error message when status is degraded/down. */
  error?: string;
}
