import type { Provider } from '../context/Provider.js';
import { createProviderRegistry, type ProviderRegistry } from '../context/ProviderRegistry.js';

import { GoogleCalendarProvider } from './google/GoogleCalendarProvider.js';
import { MockAmbientProvider } from './mock/AmbientProvider.js';
import { MockDeviceProvider } from './mock/DeviceProvider.js';
import { MockNetworkProvider } from './mock/NetworkProvider.js';
import { MockReminderProvider } from './mock/ReminderProvider.js';
import { MockWeatherProvider } from './mock/WeatherProvider.js';

/**
 * Default runtime providers — Google Calendar skeleton + remaining mocks.
 * Swap any member via the registry without touching widgets.
 */
export function createDefaultProviders(): Provider[] {
  return [
    new GoogleCalendarProvider(),
    new MockReminderProvider(),
    new MockWeatherProvider(),
    new MockNetworkProvider(),
    new MockDeviceProvider(),
    new MockAmbientProvider(),
  ];
}

/** Registry seeded with {@link createDefaultProviders}. */
export function createDefaultProviderRegistry(): ProviderRegistry {
  return createProviderRegistry(createDefaultProviders());
}
