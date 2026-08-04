import { describe, expect, it } from 'vitest';

import type { ContextProvider, ProviderPatch } from './Provider.js';

describe('ContextProvider interface', () => {
  it('allows pull-only providers', async () => {
    const provider: ContextProvider = {
      id: 'test.pull',
      pollIntervalMs: 1_000,
      fetch: (now) => ({
        currentTime: now.toISOString(),
      }),
    };

    const patch = await Promise.resolve(provider.fetch(new Date('2026-08-05T08:15:00')));
    expect(patch.currentTime).toBeDefined();
    expect(typeof provider.subscribe).toBe('undefined');
  });

  it('allows push-capable providers', () => {
    const patches: ProviderPatch[] = [];

    const provider: ContextProvider = {
      id: 'test.push',
      fetch: () => ({}),
      subscribe: (listener) => {
        listener({ internetStatus: 'offline' });
        return () => undefined;
      },
    };

    const unsubscribe = provider.subscribe?.((patch) => {
      patches.push(patch);
    });

    expect(patches).toEqual([{ internetStatus: 'offline' }]);
    unsubscribe?.();
  });
});
