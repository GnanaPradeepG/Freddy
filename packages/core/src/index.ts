export {
  BaseProvider,
  ContextAggregator,
  createContextAggregator,
  createEmptyWorkspaceContext,
  createInitialProviderHealth,
  createProviderManager,
  createProviderRegistry,
  createProviderSettings,
  finalizeWorkspaceContext,
  ProviderManager,
  ProviderRegistry,
  ProviderSettings,
  resolveProviderMode,
  resolveProviderName,
  resolveProviderType,
} from './context/index.js';
export type {
  AggregateOptions,
  AmbientThemeId,
  AnimationIntensity,
  BaseProviderOptions,
  CalendarEvent,
  CalendarProvider,
  ContextAggregatorOptions,
  ContextListener,
  ContextProvider,
  DeviceHealth,
  DeviceInfo,
  DeviceProvider,
  InstalledProvidersListener,
  InternetStatus,
  ListeningState,
  NetworkProvider,
  PeriodOfDay,
  Provider,
  ProviderHealthListener,
  ProviderManagerOptions,
  ProviderPatch,
  ProviderRegistryOptions,
  ProviderSettingsListener,
  ProviderSettingsOptions,
  Reminder,
  ReminderProvider,
  WeatherProvider,
  WeatherSnapshot,
  WorkspaceContext,
} from './context/index.js';

export {
  createDefaultProviderRegistry,
  createDefaultProviders,
  createMockDebugController,
  createMockProviders,
  defaultMockProviders,
  GoogleCalendarProvider,
  googleCalendarProvider,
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
} from './providers/index.js';
export type { MockDeviceProviderOptions } from './providers/index.js';

export {
  animationIntensityForPeriod,
  deriveReminderSummary,
  deriveSmartSuggestion,
  deriveStatusMessage,
  deriveTodaySummary,
  detectPeriodOfDay,
  formatEventDuration,
  getNextEvent,
  PERIOD_BOUNDARIES,
  voiceStateClusterLabel,
  voiceStateLabel,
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
