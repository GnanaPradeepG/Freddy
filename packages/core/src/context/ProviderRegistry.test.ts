import { describe, expect, it } from 'vitest';

import { createMockProviders } from '../providers/mock/index.js';
import { GoogleCalendarProvider } from '../providers/google/GoogleCalendarProvider.js';
import { createProviderRegistry, ProviderRegistry } from './ProviderRegistry.js';

describe('ProviderRegistry', () => {
  it('registers, lists, and looks up providers', () => {
    const registry = createProviderRegistry(createMockProviders());
    expect(registry.getAll()).toHaveLength(5);
    expect(registry.has('mock.calendar')).toBe(true);
    expect(registry.get('mock.weather')?.name).toBe('Weather Mock Provider');
  });

  it('exposes health and capabilities without concrete types', async () => {
    const registry = new ProviderRegistry({
      providers: [new GoogleCalendarProvider(), ...createMockProviders().slice(1)],
    });

    await registry.initializeAll();
    await registry.connectAll();
    await registry.refreshAll(new Date('2026-08-05T08:15:00'));

    const health = registry.getHealth();
    expect(health.map((row) => row.id)).toContain('google.calendar');
    expect(health.every((row) => row.connectionState === 'connected')).toBe(true);
    expect(health.every((row) => typeof row.refreshDurationMs === 'number')).toBe(true);

    const calendarProviders = registry.getByCapability('calendar');
    expect(calendarProviders).toHaveLength(1);
    expect(calendarProviders[0]?.id).toBe('google.calendar');
  });

  it('unregisters and disposes a provider', async () => {
    const registry = createProviderRegistry(createMockProviders());
    expect(await registry.unregister('mock.network')).toBe(true);
    expect(registry.has('mock.network')).toBe(false);
    expect(registry.getAll()).toHaveLength(4);
  });
});
