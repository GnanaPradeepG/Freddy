import { describe, expect, it } from 'vitest';

import { BaseProvider } from './BaseProvider.js';
import type { Provider, ProviderPatch } from './Provider.js';

class PullOnlyProvider extends BaseProvider {
  constructor() {
    super({
      id: 'test.pull',
      name: 'Pull Test Provider',
      type: 'custom',
      mode: 'mock',
      capabilities: ['network'],
      pollIntervalMs: 1_000,
    });
  }

  protected readPatch(now: Date): ProviderPatch {
    return { currentTime: now.toISOString() };
  }
}

class PushProvider extends BaseProvider {
  constructor() {
    super({
      id: 'test.push',
      name: 'Push Test Provider',
      type: 'custom',
      mode: 'mock',
      capabilities: ['network'],
    });
  }

  protected readPatch(): ProviderPatch {
    return {};
  }

  override subscribe(listener: (patch: ProviderPatch) => void): () => void {
    listener({ internetStatus: 'offline' });
    return () => undefined;
  }
}

describe('Provider interface', () => {
  it('supports pull-only providers via refresh', async () => {
    const provider: Provider = new PullOnlyProvider();
    await provider.initialize();
    await provider.connect();

    const patch = await provider.refresh(new Date('2026-08-05T08:15:00'));
    expect(patch.currentTime).toBeDefined();
    expect(provider.capabilities()).toEqual(['network']);
    expect(provider.health().connectionState).toBe('connected');
    expect(provider.health().status).toBe('healthy');
    expect(typeof provider.subscribe).toBe('undefined');
  });

  it('supports push-capable providers via subscribe', () => {
    const patches: ProviderPatch[] = [];
    const provider: Provider = new PushProvider();

    const unsubscribe = provider.subscribe?.((patch) => {
      patches.push(patch);
    });

    expect(patches).toEqual([{ internetStatus: 'offline' }]);
    unsubscribe?.();
  });

  it('tracks lifecycle through initialize → connect → disconnect → dispose', async () => {
    const provider = new PullOnlyProvider();
    expect(provider.health().connectionState).toBe('disconnected');

    await provider.initialize();
    await provider.connect();
    expect(provider.health().connectionState).toBe('connected');

    await provider.disconnect();
    expect(provider.health().connectionState).toBe('disconnected');

    await provider.dispose();
    await expect(provider.refresh()).rejects.toThrow(/disposed/);
  });
});
