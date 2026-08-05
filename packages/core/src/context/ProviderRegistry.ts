import type { ProviderCapability, ProviderHealth } from '@jarvis/shared';

import type { Provider, ProviderPatch } from './Provider.js';

export interface ProviderRegistryOptions {
  /** Seed providers registered at construction. */
  providers?: readonly Provider[];
}

/**
 * Central registry for pluggable providers.
 *
 * ContextAggregator depends on this registry — never on concrete Google/Mock/etc. classes.
 * Swap, add, or remove integrations without touching widgets or aggregation logic.
 */
export class ProviderRegistry {
  private readonly providers = new Map<string, Provider>();

  constructor(options: ProviderRegistryOptions = {}) {
    for (const provider of options.providers ?? []) {
      this.register(provider);
    }
  }

  /** Register a provider. Replaces any existing provider with the same id. */
  register(provider: Provider): void {
    this.providers.set(provider.id, provider);
  }

  /** Unregister and dispose a provider by id. */
  async unregister(id: string): Promise<boolean> {
    const provider = this.providers.get(id);
    if (!provider) {
      return false;
    }

    this.providers.delete(id);
    await provider.dispose();
    return true;
  }

  get(id: string): Provider | undefined {
    return this.providers.get(id);
  }

  has(id: string): boolean {
    return this.providers.has(id);
  }

  getAll(): readonly Provider[] {
    return [...this.providers.values()];
  }

  /** Initialize every registered provider. */
  async initializeAll(): Promise<void> {
    await Promise.all(
      this.getAll().map((provider) => Promise.resolve(provider.initialize())),
    );
  }

  /** Connect every registered provider. */
  async connectAll(): Promise<void> {
    await Promise.all(
      this.getAll().map((provider) => Promise.resolve(provider.connect())),
    );
  }

  /** Disconnect every registered provider. */
  async disconnectAll(): Promise<void> {
    await Promise.all(
      this.getAll().map((provider) => Promise.resolve(provider.disconnect())),
    );
  }

  /** Dispose and clear every registered provider. */
  async disposeAll(): Promise<void> {
    const providers = this.getAll();
    this.providers.clear();
    await Promise.all(
      providers.map((provider) => Promise.resolve(provider.dispose())),
    );
  }

  /** Refresh a single provider. */
  async refresh(id: string, now?: Date): Promise<ProviderPatch> {
    const provider = this.providers.get(id);
    if (!provider) {
      throw new Error(`Provider "${id}" is not registered`);
    }

    return provider.refresh(now);
  }

  /** Refresh every registered provider. Failures yield empty patches. */
  async refreshAll(now?: Date): Promise<Map<string, ProviderPatch>> {
    const instant = now ?? new Date();
    const entries = await Promise.all(
      this.getAll().map(async (provider) => {
        try {
          const patch = await provider.refresh(instant);
          return [provider.id, patch] as const;
        } catch {
          return [provider.id, {}] as const;
        }
      }),
    );

    return new Map(entries);
  }

  /** Latest health snapshot for every registered provider. */
  getHealth(): readonly ProviderHealth[] {
    return this.getAll().map((provider) => provider.health());
  }

  /** Capability map keyed by provider id. */
  getCapabilities(): ReadonlyMap<string, readonly ProviderCapability[]> {
    return new Map(
      this.getAll().map((provider) => [provider.id, provider.capabilities()] as const),
    );
  }

  /** Providers that declare a given capability. */
  getByCapability(capability: ProviderCapability): readonly Provider[] {
    return this.getAll().filter((provider) => provider.capabilities().includes(capability));
  }
}

/** Convenience factory. */
export function createProviderRegistry(
  providers: readonly Provider[] = [],
): ProviderRegistry {
  return new ProviderRegistry({ providers });
}
