import { describe, expect, it } from 'vitest';

import { ContextAggregator } from '../../context/ContextAggregator.js';
import { createProviderRegistry } from '../../context/ProviderRegistry.js';
import { createMockProviders } from '../mock/index.js';
import { GoogleCalendarProvider } from './GoogleCalendarProvider.js';

describe('GoogleCalendarProvider', () => {
  const now = new Date('2026-08-05T08:15:00');

  it('implements the full Provider lifecycle with fixture data', async () => {
    const provider = new GoogleCalendarProvider();

    expect(provider.id).toBe('google.calendar');
    expect(provider.type).toBe('google');
    expect(provider.mode).toBe('real');
    expect(provider.capabilities()).toEqual(['calendar']);

    await provider.initialize();
    await provider.connect();
    expect(provider.health().connectionState).toBe('connected');

    const patch = await provider.refresh(now);
    expect(patch.upcomingEvents?.map((event) => event.title)).toEqual([
      'Design Review',
      'Client Meeting',
    ]);
    expect(provider.health().status).toBe('healthy');
    expect(provider.health().refreshDurationMs).not.toBeNull();

    await provider.disconnect();
    expect(provider.health().connectionState).toBe('disconnected');
  });

  it('wires into ContextAggregator via the registry like any other provider', async () => {
    const providers = [
      new GoogleCalendarProvider(),
      ...createMockProviders().filter((provider) => provider.id !== 'mock.calendar'),
    ];
    const aggregator = new ContextAggregator({
      registry: createProviderRegistry(providers),
      now: () => now,
    });

    await aggregator.start();
    const context = aggregator.getContext();

    expect(context.upcomingEvents.map((event) => event.title)).toEqual([
      'Design Review',
      'Client Meeting',
    ]);
    expect(aggregator.getProviderHealth().find((row) => row.id === 'google.calendar')).toMatchObject(
      {
        type: 'google',
        status: 'healthy',
        connectionState: 'connected',
        capabilities: ['calendar'],
      },
    );

    aggregator.stop();
  });
});
