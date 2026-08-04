import type { ContextProvider } from '../../context/Provider.js';

import { MockCalendarProvider, mockCalendarProvider } from './CalendarProvider.js';
import { MockDeviceProvider, mockDeviceProvider } from './DeviceProvider.js';
import {
  createMockDebugController,
  MockDebugController,
} from './MockDebugController.js';
import { MockNetworkProvider, mockNetworkProvider } from './NetworkProvider.js';
import { MockReminderProvider, mockReminderProvider } from './ReminderProvider.js';
import { MockWeatherProvider, mockWeatherProvider } from './WeatherProvider.js';

/** Fresh mock provider bundle — swap any member for a real implementation later. */
export function createMockProviders(): ContextProvider[] {
  return [
    new MockCalendarProvider(),
    new MockReminderProvider(),
    new MockWeatherProvider(),
    new MockNetworkProvider(),
    new MockDeviceProvider(),
  ];
}

/** Shared singleton mocks for simple demos. */
export const defaultMockProviders: ContextProvider[] = [
  mockCalendarProvider,
  mockReminderProvider,
  mockWeatherProvider,
  mockNetworkProvider,
  mockDeviceProvider,
];

export {
  createMockDebugController,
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
};
