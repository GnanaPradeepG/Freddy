import { describe, expect, it, vi } from 'vitest';

import { MockWeatherProvider } from '../providers/mock/WeatherProvider.js';
import { createMockProviders } from '../providers/mock/index.js';
import { BaseProvider } from './BaseProvider.js';
import { ContextAggregator } from './ContextAggregator.js';
import type { ProviderPatch } from './Provider.js';
import { createProviderManager } from './ProviderManager.js';
import { createProviderRegistry } from './ProviderRegistry.js';
import { createProviderSettings } from './ProviderSettings.js';

class CountingProvider extends BaseProvider {
  refreshCount = 0;

  constructor() {
    super({
      id: 'test.counting',
      name: 'Counting Provider',
      type: 'custom',
      mode: 'mock',
      capabilities: ['network'],
      version: '1.2.3',
      icon: 'X',
    });
  }

  protected readPatch(): ProviderPatch {
    this.refreshCount += 1;
    return { internetStatus: 'online' };
  }
}

describe('ProviderSettings', () => {
  it('defaults providers to enabled', () => {
    const settings = createProviderSettings();
    expect(settings.isEnabled('any.id')).toBe(true);
  });

  it('tracks enable and disable', () => {
    const settings = createProviderSettings({
      initial: { 'mock.weather': { enabled: true } },
    });

    settings.disable('mock.weather');
    expect(settings.isEnabled('mock.weather')).toBe(false);
    expect(settings.get('mock.weather')).toEqual({ enabled: false });

    settings.enable('mock.weather');
    expect(settings.isEnabled('mock.weather')).toBe(true);
  });

  it('notifies subscribers on change', () => {
    const settings = createProviderSettings();
    const listener = vi.fn();
    settings.subscribe(listener);

    settings.disable('mock.weather');
    expect(listener).toHaveBeenCalledWith({ 'mock.weather': { enabled: false } });
  });
});

describe('ProviderManager', () => {
  it('lists installed providers with management fields', async () => {
    const registry = createProviderRegistry(createMockProviders());
    const settings = createProviderSettings();
    const aggregator = new ContextAggregator({ registry, settings });
    const manager = createProviderManager({ registry, aggregator, settings });

    await aggregator.start();

    const weather = manager.get('mock.weather');
    expect(weather).toMatchObject({
      id: 'mock.weather',
      name: 'Weather Mock Provider',
      version: '0.1.0',
      icon: 'W',
      enabled: true,
      connected: true,
      health: 'healthy',
      capabilities: ['weather'],
    });
    expect(weather?.lastSync).toBeTruthy();
    expect(manager.list()).toHaveLength(6);

    aggregator.stop();
    manager.dispose();
  });

  it('disables a provider so the aggregator skips it', async () => {
    const counter = new CountingProvider();
    const weather = new MockWeatherProvider();
    const registry = createProviderRegistry([counter, weather]);
    const settings = createProviderSettings();
    const aggregator = new ContextAggregator({ registry, settings });
    const manager = createProviderManager({ registry, aggregator, settings });

    await aggregator.start();
    expect(counter.refreshCount).toBeGreaterThan(0);
    const before = counter.refreshCount;

    await manager.disable('test.counting');
    expect(manager.get('test.counting')?.enabled).toBe(false);
    expect(counter.health().connectionState).toBe('disconnected');

    await aggregator.refresh();
    expect(counter.refreshCount).toBe(before);

    await manager.enable('test.counting');
    expect(manager.get('test.counting')?.enabled).toBe(true);
    expect(counter.health().connectionState).toBe('connected');
    expect(counter.refreshCount).toBeGreaterThan(before);

    aggregator.stop();
    manager.dispose();
  });

  it('supports refresh, reconnect, and restart', async () => {
    const registry = createProviderRegistry([new MockWeatherProvider()]);
    const settings = createProviderSettings();
    const aggregator = new ContextAggregator({ registry, settings });
    const manager = createProviderManager({ registry, aggregator, settings });

    await aggregator.start();

    await manager.refresh('mock.weather');
    expect(manager.get('mock.weather')?.health).toBe('healthy');

    await manager.reconnect('mock.weather');
    expect(manager.get('mock.weather')?.connected).toBe(true);

    await manager.restart('mock.weather');
    expect(manager.get('mock.weather')?.connected).toBe(true);

    aggregator.stop();
    manager.dispose();
  });

  it('rejects refresh on a disabled provider', async () => {
    const registry = createProviderRegistry([new MockWeatherProvider()]);
    const settings = createProviderSettings();
    const aggregator = new ContextAggregator({ registry, settings });
    const manager = createProviderManager({ registry, aggregator, settings });

    await aggregator.start();
    await manager.disable('mock.weather');

    await expect(manager.refresh('mock.weather')).rejects.toThrow('disabled');
    await expect(manager.reconnect('mock.weather')).rejects.toThrow('disabled');
    await expect(manager.restart('mock.weather')).rejects.toThrow('disabled');

    aggregator.stop();
    manager.dispose();
  });
});

describe('ContextAggregator disabled providers', () => {
  it('ignores disabled providers during aggregate', async () => {
    const counter = new CountingProvider();
    const settings = createProviderSettings({
      initial: { 'test.counting': { enabled: false } },
    });
    const aggregator = new ContextAggregator({
      registry: createProviderRegistry([counter]),
      settings,
    });

    await aggregator.aggregate();
    expect(counter.refreshCount).toBe(0);
    expect(aggregator.getActiveProviders()).toHaveLength(0);
  });
});
