export { ContextAggregator, createContextAggregator } from './ContextAggregator.js';
export type { AggregateOptions } from './ContextAggregator.js';

export {
  deriveContextMessage,
  deriveFocusLabel,
  internetStatusLabel,
} from './deriveContextMessage.js';

export {
  WorkspaceContextProvider,
  useWorkspaceContext,
} from './WorkspaceContextProvider.js';
export type { WorkspaceContextProviderProps } from './WorkspaceContextProvider.js';

export type {
  CalendarProvider,
  ContextProviders,
  DeviceProvider,
  DeviceSnapshot,
  NetworkProvider,
  RemindersProvider,
  WeatherProvider,
} from './providers/types.js';

export {
  createMockProviders,
  defaultMockProviders,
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
} from './providers/mock/index.js';
