import { afterEach, describe, expect, it, vi } from 'vitest';

import { createMockProviders } from '../providers/mock/index.js';
import type { ContextProvider, ProviderPatch } from './Provider.js';
import { ContextAggregator } from './ContextAggregator.js';

describe('ContextAggregator', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('merges all mock providers into WorkspaceContext', async () => {
    const now = new Date('2026-08-05T08:15:00');
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => now,
    });

    const context = await aggregator.aggregate({ now, listeningState: 'idle' });

    expect(context.now).toEqual(now);
    expect(context.currentTime.length).toBeGreaterThan(0);
    expect(context.currentDate.length).toBeGreaterThan(0);
    expect(context.periodOfDay).toBe('morning');
    expect(context.theme).toBe('morning');
    expect(context.weather.temperature).toBe('22°');
    expect(context.weather.condition).toBe('Cloudy');
    expect(context.upcomingEvents.map((event) => event.title)).toEqual([
      'Design Review',
      'Client Meeting',
    ]);
    expect(context.reminders[0]?.title).toBe('Submit Expense Report');
    expect(context.internetStatus).toBe('online');
    expect(context.device.health).toBe('healthy');
    expect(context.device.batteryPercent).toBe(96);
    expect(context.listeningState).toBe('idle');
    expect(context.statusMessage).toContain('Design Review');
    expect(context.animationIntensity).toBe('normal');
  });

  it('allows listening override without touching providers', async () => {
    const aggregator = new ContextAggregator({ providers: createMockProviders() });
    const context = await aggregator.aggregate({
      now: new Date('2026-08-05T08:15:00'),
      listeningState: 'listening',
    });

    expect(context.listeningState).toBe('listening');
  });

  it('notifies subscribers when context changes', async () => {
    const aggregator = new ContextAggregator({ providers: createMockProviders() });
    const snapshots: string[] = [];

    const unsubscribe = aggregator.subscribe((context) => {
      snapshots.push(context.statusMessage);
    });

    await aggregator.refresh({ now: new Date('2026-08-05T08:15:00') });
    expect(snapshots.length).toBe(1);
    expect(snapshots[0]).toContain('Design Review');

    unsubscribe();
    await aggregator.refresh({ now: new Date('2026-08-05T08:20:00') });
    expect(snapshots.length).toBe(1);
  });

  it('supports push updates via provider.subscribe', async () => {
    let pushListener: ((patch: ProviderPatch) => void) | undefined;

    const pushProvider: ContextProvider = {
      id: 'test.push',
      fetch: () => ({ internetStatus: 'online' }),
      subscribe: (listener) => {
        pushListener = listener;
        return () => {
          pushListener = undefined;
        };
      },
    };

    const aggregator = new ContextAggregator({
      providers: [...createMockProviders(), pushProvider],
      pollIntervalMs: 0,
    });

    await aggregator.start();
    expect(aggregator.getContext().internetStatus).toBe('online');

    pushListener?.({ internetStatus: 'limited' });

    expect(aggregator.getContext().internetStatus).toBe('limited');

    aggregator.stop();
  });

  it('exposes an immutable frozen snapshot', async () => {
    const aggregator = new ContextAggregator({ providers: createMockProviders() });
    await aggregator.refresh({ now: new Date('2026-08-05T08:15:00') });

    const context = aggregator.getContext();
    expect(Object.isFrozen(context)).toBe(true);
  });

  it('tracks provider health and refresh timestamp', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => new Date('2026-08-05T08:15:00'),
    });

    expect(aggregator.getLastRefreshedAt()).toBeNull();
    expect(aggregator.getProviderHealth().every((row) => row.status === 'unknown')).toBe(
      true,
    );

    await aggregator.refresh();

    expect(aggregator.getLastRefreshedAt()).toBeInstanceOf(Date);
    expect(aggregator.getProviders()).toHaveLength(5);

    const health = aggregator.getProviderHealth();
    expect(health.map((row) => row.name)).toContain('Calendar Mock Provider');
    expect(health.every((row) => row.status === 'healthy')).toBe(true);
    expect(health.every((row) => row.mode === 'mock')).toBe(true);
    expect(health.every((row) => typeof row.latency === 'number')).toBe(true);
  });

  it('marks a provider down when fetch throws without failing aggregation', async () => {
    const failing: ContextProvider = {
      id: 'mock.broken',
      name: 'Broken Mock Provider',
      mode: 'mock',
      fetch: () => {
        throw new Error('provider boom');
      },
    };

    const aggregator = new ContextAggregator({
      providers: [failing],
      now: () => new Date('2026-08-05T08:15:00'),
    });

    await aggregator.refresh();

    const health = aggregator.getProviderHealth()[0];
    expect(health?.status).toBe('down');
    expect(health?.error).toBe('provider boom');
  });
});
