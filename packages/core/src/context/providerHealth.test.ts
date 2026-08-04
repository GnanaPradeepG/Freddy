import { describe, expect, it } from 'vitest';

import type { ContextProvider } from './Provider.js';
import {
  createInitialProviderHealth,
  resolveProviderMode,
  resolveProviderName,
} from './providerHealth.js';

describe('providerHealth helpers', () => {
  it('derives mock mode and display name from id', () => {
    const provider: ContextProvider = {
      id: 'mock.calendar',
      fetch: () => ({}),
    };

    expect(resolveProviderMode(provider)).toBe('mock');
    expect(resolveProviderName(provider)).toBe('Calendar Mock Provider');
  });

  it('prefers explicit name and mode', () => {
    const provider: ContextProvider = {
      id: 'google.calendar',
      name: 'Google Calendar',
      mode: 'real',
      fetch: () => ({}),
    };

    expect(resolveProviderMode(provider)).toBe('real');
    expect(resolveProviderName(provider)).toBe('Google Calendar');
  });

  it('creates an unknown health seed', () => {
    const provider: ContextProvider = {
      id: 'mock.weather',
      name: 'Weather Mock Provider',
      mode: 'mock',
      fetch: () => ({}),
    };

    expect(createInitialProviderHealth(provider)).toEqual({
      id: 'mock.weather',
      name: 'Weather Mock Provider',
      status: 'unknown',
      lastUpdated: null,
      latency: null,
      mode: 'mock',
    });
  });
});
