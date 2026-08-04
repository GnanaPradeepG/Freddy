import { describe, expect, it } from 'vitest';

import { createMockProviders } from './index.js';
import { MockCalendarProvider } from './CalendarProvider.js';
import { MockDeviceProvider } from './DeviceProvider.js';
import { MockNetworkProvider } from './NetworkProvider.js';
import { MockReminderProvider } from './ReminderProvider.js';
import { MockWeatherProvider } from './WeatherProvider.js';

describe('mock providers', () => {
  const now = new Date('2026-08-05T08:15:00');

  it('createMockProviders returns five swappable adapters', () => {
    const providers = createMockProviders();
    expect(providers).toHaveLength(5);
    expect(providers.map((provider) => provider.id)).toEqual([
      'mock.calendar',
      'mock.reminders',
      'mock.weather',
      'mock.network',
      'mock.device',
    ]);
  });

  it('MockCalendarProvider emits Design Review and Client Meeting', () => {
    const provider = new MockCalendarProvider();
    const events = provider.getUpcomingEvents(now);
    expect(events[0]?.title).toBe('Design Review');
    expect(events[1]?.title).toBe('Client Meeting');

    const patch = provider.fetch(now);
    expect(patch.upcomingEvents).toHaveLength(2);
  });

  it('MockWeatherProvider emits 22 Cloudy', () => {
    const weather = new MockWeatherProvider().getWeather(now);
    expect(weather.temperature).toBe('22°');
    expect(weather.condition).toBe('Cloudy');
  });

  it('MockReminderProvider emits Submit Expense Report', () => {
    const reminders = new MockReminderProvider().getReminders(now);
    expect(reminders[0]?.title).toBe('Submit Expense Report');
  });

  it('MockNetworkProvider reports online', () => {
    expect(new MockNetworkProvider().getInternetStatus(now)).toBe('online');
  });

  it('MockDeviceProvider reports healthy vitals', () => {
    const device = new MockDeviceProvider().getDeviceSnapshot(now);
    expect(device.health).toBe('healthy');
    expect(device.batteryPercent).toBe(96);
    expect(device.memoryUsagePercent).toBeGreaterThan(0);
    expect(device.cpuLoadPercent).toBeGreaterThan(0);

    const patch = new MockDeviceProvider().fetch(now);
    expect(patch.currentTime).toBeTruthy();
    expect(patch.device).toEqual(device);
  });
});
