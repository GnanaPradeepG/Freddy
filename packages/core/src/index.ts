export {
  ContextAggregator,
  createContextAggregator,
  createEmptyWorkspaceContext,
  createInitialProviderHealth,
  finalizeWorkspaceContext,
  resolveProviderMode,
  resolveProviderName,
} from './context/index.js';
export type {
  AggregateOptions,
  AmbientThemeId,
  AnimationIntensity,
  CalendarEvent,
  CalendarProvider,
  ContextAggregatorOptions,
  ContextListener,
  ContextProvider,
  DeviceHealth,
  DeviceInfo,
  DeviceProvider,
  InternetStatus,
  ListeningState,
  NetworkProvider,
  PeriodOfDay,
  ProviderHealthListener,
  ProviderPatch,
  Reminder,
  ReminderProvider,
  WeatherProvider,
  WeatherSnapshot,
  WorkspaceContext,
} from './context/index.js';

export {
  createMockDebugController,
  createMockProviders,
  defaultMockProviders,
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
} from './providers/index.js';
export type { MockDeviceProviderOptions } from './providers/index.js';

export {
  animationIntensityForPeriod,
  deriveStatusMessage,
  detectPeriodOfDay,
  PERIOD_BOUNDARIES,
} from './ambient/index.js';

export { IntervalScheduler } from './scheduler/index.js';

export {
  atLocalTime,
  formatCurrentDate,
  formatCurrentTime,
  formatEventTime,
} from './time/index.js';
export type { FormatTimeOptions } from './time/index.js';

export {
  deriveFocusLabel,
  deviceHealthLabel,
  internetStatusLabel,
} from './utils/index.js';

/** Back-compat alias used by earlier context-layer consumers. */
export { deriveStatusMessage as deriveContextMessage } from './ambient/index.js';
