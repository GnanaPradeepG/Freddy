import type {
  ProviderCapability,
  ProviderConnectionState,
  ProviderHealth,
  ProviderMode,
  ProviderStatus,
  ProviderType,
} from '@jarvis/shared';

import type { Provider, ProviderPatch } from './Provider.js';

export interface BaseProviderOptions {
  id: string;
  name: string;
  type: ProviderType;
  mode: ProviderMode;
  capabilities: readonly ProviderCapability[];
  version?: string;
  icon?: string;
  pollIntervalMs?: number;
}

/**
 * Shared lifecycle + health tracking for all providers.
 * Concrete adapters implement `readPatch` (and optional subscribe).
 */
export abstract class BaseProvider implements Provider {
  readonly id: string;
  readonly name: string;
  readonly type: ProviderType;
  readonly mode: ProviderMode;
  readonly version: string;
  readonly icon: string;
  readonly pollIntervalMs?: number;

  private readonly declaredCapabilities: readonly ProviderCapability[];
  private connectionState: ProviderConnectionState = 'disconnected';
  private status: ProviderStatus = 'unknown';
  private lastUpdated: string | null = null;
  private lastRefreshAt: string | null = null;
  private refreshDurationMs: number | null = null;
  private error: string | undefined;
  private initialized = false;
  private disposed = false;

  constructor(options: BaseProviderOptions) {
    this.id = options.id;
    this.name = options.name;
    this.type = options.type;
    this.mode = options.mode;
    this.version = options.version ?? '0.1.0';
    this.icon = options.icon ?? defaultIconForType(options.type);
    this.declaredCapabilities = options.capabilities;
    if (options.pollIntervalMs !== undefined) {
      this.pollIntervalMs = options.pollIntervalMs;
    }
  }

  /** Domain contribution — implemented by concrete providers. */
  protected abstract readPatch(now: Date): ProviderPatch | Promise<ProviderPatch>;

  /** Optional hook after initialize(). */
  protected onInitialize(): void | Promise<void> {
    return undefined;
  }

  /**
   * Optional hook during connect().
   * Real providers plug OAuth / sockets here later.
   */
  protected onConnect(): void | Promise<void> {
    return undefined;
  }

  /** Optional hook during disconnect(). */
  protected onDisconnect(): void | Promise<void> {
    return undefined;
  }

  /** Optional hook during dispose(). */
  protected onDispose(): void | Promise<void> {
    return undefined;
  }

  async initialize(): Promise<void> {
    this.assertNotDisposed();
    if (this.initialized) {
      return;
    }

    await this.onInitialize();
    this.initialized = true;
  }

  async connect(): Promise<void> {
    this.assertNotDisposed();
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.connectionState === 'connected') {
      return;
    }

    this.connectionState = 'connecting';
    try {
      await this.onConnect();
      this.connectionState = 'connected';
      if (this.status === 'unknown') {
        this.status = 'healthy';
      }
      this.error = undefined;
    } catch (error) {
      this.connectionState = 'error';
      this.status = 'down';
      this.error = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.disposed || this.connectionState === 'disconnected') {
      this.connectionState = 'disconnected';
      return;
    }

    try {
      await this.onDisconnect();
    } finally {
      this.connectionState = 'disconnected';
    }
  }

  async refresh(now: Date = new Date()): Promise<ProviderPatch> {
    this.assertNotDisposed();
    if (!this.initialized) {
      await this.initialize();
    }

    const started = nowMs();
    this.lastRefreshAt = new Date().toISOString();

    try {
      const patch = await Promise.resolve(this.readPatch(now));
      const duration = Math.max(0, Math.round(nowMs() - started));
      this.refreshDurationMs = duration;
      this.lastUpdated = new Date().toISOString();
      this.status = 'healthy';
      this.error = undefined;
      return patch;
    } catch (error) {
      const duration = Math.max(0, Math.round(nowMs() - started));
      this.refreshDurationMs = duration;
      this.lastUpdated = new Date().toISOString();
      this.status = 'down';
      this.error = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }

  health(): ProviderHealth {
    const snapshot: ProviderHealth = {
      id: this.id,
      name: this.name,
      type: this.type,
      status: this.status,
      connectionState: this.connectionState,
      capabilities: [...this.declaredCapabilities],
      lastUpdated: this.lastUpdated,
      lastRefreshAt: this.lastRefreshAt,
      refreshDurationMs: this.refreshDurationMs,
      latency: this.refreshDurationMs,
      mode: this.mode,
    };

    if (this.error !== undefined) {
      snapshot.error = this.error;
    }

    return snapshot;
  }

  async dispose(): Promise<void> {
    if (this.disposed) {
      return;
    }

    await this.disconnect();
    await this.onDispose();
    this.disposed = true;
    this.initialized = false;
    this.status = 'unknown';
  }

  capabilities(): readonly ProviderCapability[] {
    return this.declaredCapabilities;
  }

  /**
   * Optional push channel. Subclasses may implement for event-driven updates.
   * Declared here so overrides type-check cleanly against BaseProvider.
   */
  subscribe?(listener: (patch: ProviderPatch) => void): () => void;

  protected assertNotDisposed(): void {
    if (this.disposed) {
      throw new Error(`Provider "${this.id}" has been disposed`);
    }
  }
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function defaultIconForType(type: ProviderType): string {
  switch (type) {
    case 'google':
      return 'G';
    case 'microsoft':
      return 'M';
    case 'apple':
      return 'A';
    case 'spotify':
      return 'S';
    case 'weather':
      return 'W';
    case 'home-assistant':
      return 'H';
    case 'raspberry-pi':
      return 'π';
    case 'ai':
      return 'AI';
    case 'mock':
      return '·';
    default:
      return '◇';
  }
}
