import { describe, expect, it } from 'vitest';

import { BaseProvider } from './BaseProvider.js';
import type { ProviderPatch } from './Provider.js';
import {
  createInitialProviderHealth,
  resolveProviderMode,
  resolveProviderName,
  resolveProviderType,
} from './providerHealth.js';

class StubProvider extends BaseProvider {
  constructor(
    id: string,
    options?: Partial<{ name: string; type: 'mock' | 'google' | 'custom'; mode: 'mock' | 'real' }>,
  ) {
    super({
      id,
      name: options?.name ?? '',
      type: options?.type ?? 'custom',
      mode: options?.mode ?? 'mock',
      capabilities: ['calendar'],
    });
  }

  protected readPatch(): ProviderPatch {
    return {};
  }
}

describe('providerHealth helpers', () => {
  it('derives mock mode and display name from id', () => {
    const provider = new StubProvider('mock.calendar', {
      name: '',
      type: 'mock',
      mode: 'mock',
    });

    expect(resolveProviderMode(provider)).toBe('mock');
    expect(resolveProviderType(provider)).toBe('mock');
    // Explicit empty name falls through to id-derived label
    expect(resolveProviderName({ id: 'mock.calendar', mode: 'mock', name: '' })).toBe(
      'Calendar Mock Provider',
    );
  });

  it('prefers explicit name, mode, and type', () => {
    const provider = new StubProvider('google.calendar', {
      name: 'Google Calendar',
      type: 'google',
      mode: 'real',
    });

    expect(resolveProviderMode(provider)).toBe('real');
    expect(resolveProviderType(provider)).toBe('google');
    expect(resolveProviderName(provider)).toBe('Google Calendar');
  });

  it('creates an unknown health seed from provider.health()', () => {
    const provider = new StubProvider('mock.weather', {
      name: 'Weather Mock Provider',
      type: 'mock',
      mode: 'mock',
    });

    expect(createInitialProviderHealth(provider)).toMatchObject({
      id: 'mock.weather',
      name: 'Weather Mock Provider',
      type: 'mock',
      status: 'unknown',
      connectionState: 'disconnected',
      capabilities: ['calendar'],
      lastUpdated: null,
      lastRefreshAt: null,
      refreshDurationMs: null,
      latency: null,
      mode: 'mock',
    });
  });
});
