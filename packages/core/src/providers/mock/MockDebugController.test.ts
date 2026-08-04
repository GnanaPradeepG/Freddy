import { describe, expect, it } from 'vitest';

import { ContextAggregator } from '../../context/ContextAggregator.js';
import { createMockProviders } from './index.js';
import { createMockDebugController } from './MockDebugController.js';

describe('MockDebugController', () => {
  it('simulates offline and restores online via mock network', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => new Date('2026-08-05T08:15:00'),
    });
    await aggregator.refresh();

    const debug = createMockDebugController(aggregator);
    await debug.simulateOffline();
    expect(aggregator.getContext().internetStatus).toBe('offline');

    await debug.simulateOnline();
    expect(aggregator.getContext().internetStatus).toBe('online');
  });

  it('cycles period of day via clock override', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => new Date('2026-08-05T08:15:00'),
    });
    await aggregator.refresh();
    expect(aggregator.getContext().periodOfDay).toBe('morning');

    const debug = createMockDebugController(aggregator);
    await debug.cyclePeriodOfDay();
    expect(aggregator.getContext().periodOfDay).toBe('afternoon');
    expect(aggregator.getClockOverride()).not.toBeNull();
  });

  it('clears events and simulates an upcoming meeting', async () => {
    const now = new Date('2026-08-05T08:15:00');
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => now,
    });
    await aggregator.refresh();

    const debug = createMockDebugController(aggregator);
    await debug.clearEvents();
    expect(aggregator.getContext().upcomingEvents).toHaveLength(0);

    await debug.simulateUpcomingMeeting();
    expect(aggregator.getContext().upcomingEvents[0]?.title).toBe('Simulated Standup');
  });

  it('randomizes weather fixtures', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => new Date('2026-08-05T08:15:00'),
    });
    await aggregator.refresh();
    const before = aggregator.getContext().weather.condition;

    const debug = createMockDebugController(aggregator);
    await debug.randomizeWeather();
    const after = aggregator.getContext().weather.condition;

    expect(after).not.toBe(before);
  });

  it('toggles listening state on the mock device provider', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => new Date('2026-08-05T08:15:00'),
    });
    await aggregator.refresh();
    expect(aggregator.getContext().listeningState).toBe('idle');

    const debug = createMockDebugController(aggregator);
    await debug.toggleListeningState();
    expect(aggregator.getContext().listeningState).toBe('listening');
  });
});
