import type {
  InstalledProvider,
  ProviderCapability,
  ProviderType,
} from '@jarvis/shared';

import type { ContextAggregator } from './ContextAggregator.js';
import type { Provider } from './Provider.js';
import type { ProviderRegistry } from './ProviderRegistry.js';
import {
  createProviderSettings,
  type ProviderSettings,
} from './ProviderSettings.js';

export type InstalledProvidersListener = (
  providers: readonly InstalledProvider[],
) => void;

export interface ProviderManagerOptions {
  registry: ProviderRegistry;
  aggregator: ContextAggregator;
  settings?: ProviderSettings;
}

/**
 * Provider Management System.
 *
 * Orchestrates enable / disable / restart / refresh / reconnect over the
 * existing ProviderRegistry + ContextAggregator — without changing aggregation
 * architecture. New vendor adapters (Google, Outlook, Spotify, …) register
 * as Providers and become manageable automatically.
 */
export class ProviderManager {
  private readonly registry: ProviderRegistry;
  private readonly aggregator: ContextAggregator;
  private readonly settings: ProviderSettings;
  private readonly listeners = new Set<InstalledProvidersListener>();
  private readonly unsubscribeSettings: () => void;

  constructor(options: ProviderManagerOptions) {
    this.registry = options.registry;
    this.aggregator = options.aggregator;
    this.settings = options.settings ?? createProviderSettings();

    for (const provider of this.registry.getAll()) {
      this.settings.ensure(provider.id);
    }

    this.unsubscribeSettings = this.settings.subscribe(() => {
      this.publish();
    });
  }

  getSettings(): ProviderSettings {
    return this.settings;
  }

  getRegistry(): ProviderRegistry {
    return this.registry;
  }

  /** Management view of every registered provider. */
  list(): readonly InstalledProvider[] {
    return this.registry.getAll().map((provider) => this.toInstalled(provider));
  }

  get(id: string): InstalledProvider | undefined {
    const provider = this.registry.get(id);
    if (!provider) {
      return undefined;
    }

    return this.toInstalled(provider);
  }

  async enable(id: string): Promise<void> {
    const provider = this.requireProvider(id);
    this.settings.enable(id);
    await provider.initialize();
    await provider.connect();
    await this.aggregator.refresh();
    this.publish();
  }

  async disable(id: string): Promise<void> {
    const provider = this.requireProvider(id);
    this.settings.disable(id);
    await provider.disconnect();
    await this.aggregator.refresh();
    this.publish();
  }

  /** Disconnect then connect again (keeps enabled state). */
  async restart(id: string): Promise<void> {
    const provider = this.requireProvider(id);
    if (!this.settings.isEnabled(id)) {
      throw new Error(`Provider "${id}" is disabled`);
    }

    await provider.disconnect();
    await provider.connect();
    await this.aggregator.refresh();
    this.publish();
  }

  /** Pull a fresh patch from one provider, then re-aggregate. */
  async refresh(id: string): Promise<void> {
    const provider = this.requireProvider(id);
    if (!this.settings.isEnabled(id)) {
      throw new Error(`Provider "${id}" is disabled`);
    }

    try {
      await provider.refresh();
    } catch {
      // Health already records failure; still re-aggregate remaining providers.
    }

    await this.aggregator.refresh();
    this.publish();
  }

  /** Re-establish the provider session (disconnect → connect). */
  async reconnect(id: string): Promise<void> {
    const provider = this.requireProvider(id);
    if (!this.settings.isEnabled(id)) {
      throw new Error(`Provider "${id}" is disabled`);
    }

    await provider.disconnect();
    await provider.connect();
    await this.aggregator.refresh();
    this.publish();
  }

  subscribe(listener: InstalledProvidersListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  dispose(): void {
    this.unsubscribeSettings();
    this.listeners.clear();
  }

  private requireProvider(id: string): Provider {
    const provider = this.registry.get(id);
    if (!provider) {
      throw new Error(`Provider "${id}" is not registered`);
    }

    this.settings.ensure(id);
    return provider;
  }

  private toInstalled(provider: Provider): InstalledProvider {
    const health = provider.health();
    const enabled = this.settings.isEnabled(provider.id);
    const descriptor: InstalledProvider = {
      id: provider.id,
      name: provider.name,
      version: resolveVersion(provider),
      icon: resolveIcon(provider),
      enabled,
      connected: health.connectionState === 'connected',
      health: health.status,
      connectionState: health.connectionState,
      capabilities: [...(provider.capabilities() as ProviderCapability[])],
      lastSync: health.lastUpdated ?? health.lastRefreshAt,
      type: provider.type,
      mode: health.mode,
    };

    if (health.error !== undefined) {
      descriptor.error = health.error;
    }

    return descriptor;
  }

  private publish(): void {
    const snapshot = this.list();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

export function createProviderManager(
  options: ProviderManagerOptions,
): ProviderManager {
  return new ProviderManager(options);
}

function resolveVersion(provider: Provider): string {
  return provider.version ?? '0.1.0';
}

function resolveIcon(provider: Provider): string {
  if (provider.icon) {
    return provider.icon;
  }

  return defaultIconForType(provider.type);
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
