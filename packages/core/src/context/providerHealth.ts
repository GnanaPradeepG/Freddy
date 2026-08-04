import type { ProviderHealth, ProviderMode } from '@jarvis/shared';

import type { ContextProvider } from './Provider.js';

/** Derive mock vs real from an explicit mode or the provider id prefix. */
export function resolveProviderMode(provider: ContextProvider): ProviderMode {
  if (provider.mode) {
    return provider.mode;
  }

  return provider.id.startsWith('mock.') ? 'mock' : 'real';
}

/**
 * Human-readable diagnostics name.
 * Examples: mock.calendar → "Calendar Mock Provider"
 */
export function resolveProviderName(provider: ContextProvider): string {
  if (provider.name) {
    return provider.name;
  }

  const segments = provider.id.split('.');
  const mode = resolveProviderMode(provider);
  const raw = segments[segments.length - 1] ?? provider.id;
  const label = raw
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  if (mode === 'mock') {
    return `${label} Mock Provider`;
  }

  return `${label} Provider`;
}

/** Seed an unknown health row before the first successful fetch. */
export function createInitialProviderHealth(provider: ContextProvider): ProviderHealth {
  return {
    id: provider.id,
    name: resolveProviderName(provider),
    status: 'unknown',
    lastUpdated: null,
    latency: null,
    mode: resolveProviderMode(provider),
  };
}
