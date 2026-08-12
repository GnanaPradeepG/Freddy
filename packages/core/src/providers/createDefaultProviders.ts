import type { Provider } from '../context/Provider.js';
import { createProviderRegistry, type ProviderRegistry } from '../context/ProviderRegistry.js';

import { GoogleCalendarProvider } from './google/GoogleCalendarProvider.js';
import { LiveFeedProvider } from './live/LiveFeedProvider.js';
import { MockAmbientProvider } from './mock/AmbientProvider.js';
import { MockDeviceProvider } from './mock/DeviceProvider.js';
import { MockReminderProvider } from './mock/ReminderProvider.js';
import { NetworkProbeProvider } from './network/NetworkProbeProvider.js';
import { OpenMeteoWeatherProvider } from './openmeteo/OpenMeteoWeatherProvider.js';

/**
 * Default runtime providers — live weather/network feeds + fixture calendar/ambient data.
 * Swap any member via the registry without touching widgets.
 */
export function createDefaultProviders(): Provider[] {
  return [
    new GoogleCalendarProvider(),
    new MockReminderProvider(),
    new OpenMeteoWeatherProvider(),
    new NetworkProbeProvider(),
    new MockDeviceProvider(),
    new MockAmbientProvider(),
    new LiveFeedProvider(),
  ];
}

/** Registry seeded with {@link createDefaultProviders}. */
export function createDefaultProviderRegistry(): ProviderRegistry {
  return createProviderRegistry(createDefaultProviders());
}
