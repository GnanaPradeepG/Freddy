import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDefaultProviders } from '../providers/createDefaultProviders.js';
import { createMockProviders } from '../providers/mock/index.js';
import { BaseProvider } from './BaseProvider.js';
import type { ProviderPatch } from './Provider.js';
import { createProviderRegistry } from './ProviderRegistry.js';
import { ContextAggregator } from './ContextAggregator.js';

class PushProvider extends BaseProvider {
  private listener: ((patch: ProviderPatch) => void) | undefined;

  constructor() {
    super({
      id: 'test.push',
      name: 'Push Test',
      type: 'custom',
      mode: 'mock',
      capabilities: ['network'],
    });
  }

  protected readPatch(): ProviderPatch {
    return { internetStatus: 'online' };
  }

  override subscribe(listener: (patch: ProviderPatch) => void): () => void {
    this.listener = listener;
    return () => {
      this.listener = undefined;
    };
  }

  push(patch: ProviderPatch): void {
    this.listener?.(patch);
  }
}

class FailingProvider extends BaseProvider {
  constructor() {
    super({
      id: 'mock.broken',
      name: 'Broken Mock Provider',
      type: 'mock',
      mode: 'mock',
      capabilities: ['network'],
    });
  }

  protected readPatch(): ProviderPatch {
    throw new Error('provider boom');
  }
}

describe('ContextAggregator', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('merges registry providers into WorkspaceContext', async () => {
    const now = new Date('2026-08-05T08:15:00');
    const aggregator = new ContextAggregator({
      registry: createProviderRegistry(createMockProviders()),
      now: () => now,
    });

    const context = await aggregator.aggregate({ now, listeningState: 'idle' });

    expect(context.now).toEqual(now);
    expect(context.currentTime.length).toBeGreaterThan(0);
    expect(context.currentDate.length).toBeGreaterThan(0);
    expect(context.periodOfDay).toBe('morning');
    expect(context.theme).toBe('morning');
    expect(context.weather.temperature).toBe('24°');
    expect(context.weather.condition).toBe('Partly Cloudy');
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

  it('uses default providers including Google Calendar via registry', async () => {
    const now = new Date('2026-08-05T08:15:00');
    const aggregator = new ContextAggregator({
      registry: createProviderRegistry(createDefaultProviders()),
      now: () => now,
    });

    await aggregator.start();
    expect(aggregator.getProviders().map((provider) => provider.id)).toContain(
      'google.calendar',
    );
    expect(aggregator.getContext().upcomingEvents).toHaveLength(2);
    expect(
      aggregator.getProviderHealth().find((row) => row.id === 'google.calendar')?.type,
    ).toBe('google');
    aggregator.stop();
  });

  it('allows listening override without touching providers', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
    });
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
    const pushProvider = new PushProvider();
    const aggregator = new ContextAggregator({
      providers: [...createMockProviders(), pushProvider],
      pollIntervalMs: 0,
    });

    await aggregator.start();
    expect(aggregator.getContext().internetStatus).toBe('online');

    pushProvider.push({ internetStatus: 'limited' });

    expect(aggregator.getContext().internetStatus).toBe('limited');

    aggregator.stop();
  });

  it('exposes an immutable frozen snapshot', async () => {
    const aggregator = new ContextAggregator({ providers: createMockProviders() });
    await aggregator.refresh({ now: new Date('2026-08-05T08:15:00') });

    const context = aggregator.getContext();
    expect(Object.isFrozen(context)).toBe(true);
  });

  it('tracks provider health and refresh timestamp via registry', async () => {
    const aggregator = new ContextAggregator({
      providers: createMockProviders(),
      now: () => new Date('2026-08-05T08:15:00'),
    });

    expect(aggregator.getLastRefreshedAt()).toBeNull();
    expect(aggregator.getProviderHealth().every((row) => row.status === 'unknown')).toBe(
      true,
    );

    await aggregator.start();

    expect(aggregator.getLastRefreshedAt()).toBeInstanceOf(Date);
    expect(aggregator.getProviders()).toHaveLength(6);
    expect(aggregator.getRegistry().getAll()).toHaveLength(6);

    const health = aggregator.getProviderHealth();
    expect(health.map((row) => row.name)).toContain('Calendar Mock Provider');
    expect(health.every((row) => row.status === 'healthy')).toBe(true);
    expect(health.every((row) => row.mode === 'mock')).toBe(true);
    expect(health.every((row) => row.connectionState === 'connected')).toBe(true);
    expect(health.every((row) => typeof row.refreshDurationMs === 'number')).toBe(true);
    expect(health.every((row) => row.capabilities.length > 0)).toBe(true);

    aggregator.stop();
  });

  it('marks a provider down when refresh throws without failing aggregation', async () => {
    const aggregator = new ContextAggregator({
      providers: [new FailingProvider()],
      now: () => new Date('2026-08-05T08:15:00'),
    });

    await aggregator.refresh();

    const health = aggregator.getProviderHealth()[0];
    expect(health?.status).toBe('down');
    expect(health?.error).toBe('provider boom');
  });
});
