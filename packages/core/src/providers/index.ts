export {
  createDefaultProviderRegistry,
  createDefaultProviders,
} from './createDefaultProviders.js';

export {
  createMockDebugController,
  createMockProviders,
  defaultMockProviders,
  MockAmbientProvider,
  mockAmbientProvider,
  MockCalendarProvider,
  mockCalendarProvider,
  MockDebugController,
  MockDeviceProvider,
  mockDeviceProvider,
  MockNetworkProvider,
  mockNetworkProvider,
  MockReminderProvider,
  mockReminderProvider,
  MockWeatherProvider,
  mockWeatherProvider,
} from './mock/index.js';
export type { MockDeviceProviderOptions } from './mock/DeviceProvider.js';

export {
  GoogleCalendarProvider,
  googleCalendarProvider,
} from './google/index.js';

export {
  LiveFeedProvider,
  liveFeedProvider,
} from './live/index.js';

export {
  NetworkProbeProvider,
  networkProbeProvider,
} from './network/index.js';

export {
  OpenMeteoWeatherProvider,
  openMeteoWeatherProvider,
  formatGeoLabel,
  resolveGeoLocation,
  weatherCodeLabel,
} from './openmeteo/index.js';
export type { GeoLocation } from './openmeteo/geo.js';
