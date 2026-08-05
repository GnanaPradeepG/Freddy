/** Operational status of a context provider. */
export type ProviderStatus = 'healthy' | 'degraded' | 'down' | 'unknown';

/** Whether the adapter is fixture-backed or live. */
export type ProviderMode = 'mock' | 'real';

/**
 * Vendor / integration family.
 * Extensible string union — new integrations add a literal without touching widgets.
 */
export type ProviderType =
  | 'mock'
  | 'google'
  | 'microsoft'
  | 'apple'
  | 'spotify'
  | 'weather'
  | 'home-assistant'
  | 'raspberry-pi'
  | 'ai'
  | 'custom';

/** Connection lifecycle for diagnostics and future OAuth-backed adapters. */
export type ProviderConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error';

/**
 * Domain capabilities a provider may contribute.
 * Widgets depend on capabilities (e.g. calendar), never on concrete vendors.
 */
export type ProviderCapability =
  | 'calendar'
  | 'reminders'
  | 'weather'
  | 'network'
  | 'device'
  | 'media'
  | 'messaging'
  | 'ai'
  | 'home'
  | 'sensors';

/**
 * Runtime health snapshot for a single context provider.
 * Used by diagnostics surfaces — never drives layout decisions.
 */
export interface ProviderHealth {
  /** Stable provider id, e.g. "mock.calendar", "google.calendar". */
  id: string;
  /** Human-readable label for diagnostics UI. */
  name: string;
  /** Integration family (google, mock, spotify, …). */
  type: ProviderType;
  status: ProviderStatus;
  /** Whether the adapter has an active session/connection. */
  connectionState: ProviderConnectionState;
  /** Declared domain capabilities. */
  capabilities: ProviderCapability[];
  /** ISO timestamp of the last successful (or attempted) update. */
  lastUpdated: string | null;
  /** ISO timestamp of the last refresh() call. */
  lastRefreshAt: string | null;
  /** Duration of the last refresh in milliseconds. */
  refreshDurationMs: number | null;
  /**
   * Last fetch latency in milliseconds.
   * Mirrors `refreshDurationMs` for existing diagnostics consumers.
   */
  latency: number | null;
  mode: ProviderMode;
  /** Optional error message when status is degraded/down. */
  error?: string;
}
