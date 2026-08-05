import type { ProviderCapability, ProviderHealth, ProviderMode, ProviderType } from '@jarvis/shared';

import type { Provider } from './Provider.js';

/** Derive mock vs real from an explicit mode or the provider id prefix. */
export function resolveProviderMode(provider: Pick<Provider, 'id' | 'mode'>): ProviderMode {
  if (provider.mode) {
    return provider.mode;
  }

  return provider.id.startsWith('mock.') ? 'mock' : 'real';
}

/** Derive provider type from an explicit type or the provider id prefix. */
export function resolveProviderType(provider: Pick<Provider, 'id' | 'type'>): ProviderType {
  if (provider.type) {
    return provider.type;
  }

  const prefix = provider.id.split('.')[0];
  switch (prefix) {
    case 'mock':
      return 'mock';
    case 'google':
      return 'google';
    case 'microsoft':
      return 'microsoft';
    case 'apple':
      return 'apple';
    case 'spotify':
      return 'spotify';
    case 'weather':
      return 'weather';
    case 'home-assistant':
    case 'hass':
      return 'home-assistant';
    case 'rpi':
    case 'raspberry-pi':
      return 'raspberry-pi';
    case 'openai':
    case 'anthropic':
    case 'ai':
      return 'ai';
    default:
      return 'custom';
  }
}

/**
 * Human-readable diagnostics name.
 * Examples: mock.calendar → "Calendar Mock Provider"
 */
export function resolveProviderName(provider: Pick<Provider, 'id' | 'name' | 'mode'>): string {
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

/** Seed an unknown health row before the first successful refresh. */
export function createInitialProviderHealth(
  provider: Provider,
  capabilities: readonly ProviderCapability[] = provider.capabilities(),
): ProviderHealth {
  const health = provider.health();
  return {
    ...health,
    id: provider.id,
    name: resolveProviderName(provider),
    type: resolveProviderType(provider),
    mode: resolveProviderMode(provider),
    capabilities: [...capabilities],
    status: health.status === 'unknown' ? 'unknown' : health.status,
  };
}
