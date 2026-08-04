import type { ContextProviders } from '../types.js';

import { MockCalendarProvider, mockCalendarProvider } from './calendar.js';
import { MockDeviceProvider, mockDeviceProvider } from './device.js';
import { MockNetworkProvider, mockNetworkProvider } from './network.js';
import { MockRemindersProvider, mockRemindersProvider } from './reminders.js';
import { MockWeatherProvider, mockWeatherProvider } from './weather.js';

/** Fresh mock provider bundle — swap any member for a real implementation later. */
export function createMockProviders(): ContextProviders {
  return {
    calendar: new MockCalendarProvider(),
    reminders: new MockRemindersProvider(),
    weather: new MockWeatherProvider(),
    network: new MockNetworkProvider(),
    device: new MockDeviceProvider(),
  };
}

/** Shared singleton mocks for simple demos. */
export const defaultMockProviders: ContextProviders = {
  calendar: mockCalendarProvider,
  reminders: mockRemindersProvider,
  weather: mockWeatherProvider,
  network: mockNetworkProvider,
  device: mockDeviceProvider,
};

export {
  MockCalendarProvider,
  mockCalendarProvider,
  MockDeviceProvider,
  mockDeviceProvider,
  MockNetworkProvider,
  mockNetworkProvider,
  MockRemindersProvider,
  mockRemindersProvider,
  MockWeatherProvider,
  mockWeatherProvider,
};
