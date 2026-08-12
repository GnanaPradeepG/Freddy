import { describe, expect, it } from 'vitest';

import { createDefaultProviders } from '../createDefaultProviders.js';
import { createMockProviders } from './index.js';
import { MockCalendarProvider } from './CalendarProvider.js';
import { MockDeviceProvider } from './DeviceProvider.js';
import { MockNetworkProvider } from './NetworkProvider.js';
import { MockReminderProvider } from './ReminderProvider.js';
import { MockWeatherProvider } from './WeatherProvider.js';

describe('mock providers', () => {
  const now = new Date('2026-08-05T08:15:00');

  it('createMockProviders returns six swappable adapters', () => {
    const providers = createMockProviders();
    expect(providers).toHaveLength(6);
    expect(providers.map((provider) => provider.id)).toEqual([
      'mock.calendar',
      'mock.reminders',
      'mock.weather',
      'mock.network',
      'mock.device',
      'mock.ambient',
    ]);
    expect(providers.every((provider) => provider.capabilities().length > 0)).toBe(true);
  });

  it('createDefaultProviders wires live weather and network adapters', () => {
    const providers = createDefaultProviders();
    expect(providers.map((provider) => provider.id)).toEqual([
      'google.calendar',
      'mock.reminders',
      'openmeteo.weather',
      'network.probe',
      'mock.device',
      'mock.ambient',
      'live.feed',
    ]);
  });

  it('MockCalendarProvider emits Design Review and Client Meeting', async () => {
    const provider = new MockCalendarProvider();
    const events = provider.getUpcomingEvents(now);
    expect(events[0]?.title).toBe('Design Review');
    expect(events[1]?.title).toBe('Client Meeting');

    const patch = await provider.refresh(now);
    expect(patch.upcomingEvents).toHaveLength(2);
    expect(provider.health().capabilities).toEqual(['calendar']);
  });

  it('MockWeatherProvider emits 24° Partly Cloudy', () => {
    const weather = new MockWeatherProvider().getWeather(now);
    expect(weather.temperature).toBe('24°');
    expect(weather.condition).toBe('Partly Cloudy');
  });

  it('MockReminderProvider emits Submit Expense Report', () => {
    const reminders = new MockReminderProvider().getReminders(now);
    expect(reminders[0]?.title).toBe('Submit Expense Report');
  });

  it('MockNetworkProvider reports online', () => {
    expect(new MockNetworkProvider().getInternetStatus(now)).toBe('online');
  });

  it('MockDeviceProvider reports healthy vitals', async () => {
    const deviceProvider = new MockDeviceProvider();
    const device = deviceProvider.getDeviceSnapshot(now);
    expect(device.health).toBe('healthy');
    expect(device.batteryPercent).toBe(96);
    expect(device.memoryUsagePercent).toBeGreaterThan(0);
    expect(device.cpuLoadPercent).toBeGreaterThan(0);

    const patch = await deviceProvider.refresh(now);
    expect(patch.currentTime).toBeTruthy();
    expect(patch.device).toEqual(device);
  });
});
