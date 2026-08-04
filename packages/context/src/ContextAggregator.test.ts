import { describe, expect, it } from 'vitest';

import { ContextAggregator } from './ContextAggregator.js';
import { createMockProviders } from './providers/mock/index.js';

describe('ContextAggregator', () => {
  it('merges all mock providers into WorkspaceContext', async () => {
    const now = new Date('2026-08-05T09:15:00');
    const aggregator = new ContextAggregator(createMockProviders());

    const context = await aggregator.aggregate({ now, listeningState: 'idle' });

    expect(context.now).toEqual(now);
    expect(context.currentTime.length).toBeGreaterThan(0);
    expect(context.currentDate.length).toBeGreaterThan(0);
    expect(context.weather.temperature).toBe('22°');
    expect(context.weather.condition).toBe('Clear');
    expect(context.upcomingEvents.length).toBeGreaterThan(0);
    expect(context.reminders.length).toBeGreaterThan(0);
    expect(context.internetStatus).toBe('online');
    expect(context.listeningState).toBe('idle');
  });

  it('allows listening override without touching providers', async () => {
    const aggregator = new ContextAggregator(createMockProviders());
    const context = await aggregator.aggregate({
      now: new Date('2026-08-05T09:15:00'),
      listeningState: 'listening',
    });

    expect(context.listeningState).toBe('listening');
  });
});
